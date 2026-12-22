import { describe, expect, it } from 'vitest';

import { bundleSlugs } from '@/lib/componentBundle';

import { POST } from './route';

async function call(name: string, args: object = {}) {
	const response = await POST(
		new Request('http://localhost:3000/api/mcp', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
			body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
		})
	);
	const body = await response.text();
	const message = JSON.parse(body.match(/^data: (\{.*)$/m)?.[1] ?? body);
	return { text: message.result?.content?.[0]?.text as string, failed: Boolean(message.error || message.result?.isError) };
}

describe('/api/mcp', () => {
	it('lista todos os componentes com descrição', async () => {
		const { text } = await call('list_components');
		expect(text.split('\n')).toHaveLength(bundleSlugs.length);
		expect(text).toContain('- button: Button. Um botão com efeito ripple');
	});

	it.each(bundleSlugs)('entrega %s com exemplo de uso', async (slug) => {
		const { text, failed } = await call('get_component', { slug });
		expect(failed).toBe(false);
		expect(text).toMatch(/## Exemplo de uso\n\n````tsx\n\S/);
		expect(text).toContain('## Código-fonte');
	});

	it('usa o exemplo inicial e as props da página', async () => {
		const { text } = await call('get_component', { slug: 'button' });
		expect(text).toContain("<Button variant='primary' color='primary' ornament='settings'>");
		expect(text).toContain('| variant |');
	});

	it('devolve os tokens', async () => {
		expect((await call('get_tokens')).text).toContain('--primary: oklch');
	});

	it('recusa slug desconhecido', async () => {
		expect((await call('get_component', { slug: '../../package' })).failed).toBe(true);
	});
});
