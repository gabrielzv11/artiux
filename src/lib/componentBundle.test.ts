import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

import { buildPrompt } from './buildPrompt';
import { bundleSlugs, getComponentBundle } from './componentBundle';

const pages = fs
	.readdirSync('src/app/components', { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && !['utils', 'fundamentos', 'mcp'].includes(entry.name))
	.map((entry) => entry.name);

describe('getComponentBundle', () => {
	it('cobre todas as páginas de componentes', () => {
		expect([...bundleSlugs].sort()).toEqual([...pages].sort());
	});

	it.each(pages)('%s: a página tem o botão e o exemplo só importa o que o prompt entrega', (slug) => {
		const page = fs.readFileSync(`src/app/components/${slug}/page.tsx`, 'utf8');
		const usageName = page.match(/<CopyPrompt usage=\{(\w+)\}/)?.[1];
		expect(usageName).toBeDefined();

		const bundle = getComponentBundle(slug);
		const usage = page.slice(page.indexOf(`const ${usageName} =`)).split(/`;/)[0];
		const available = [
			...bundle.files.map((file) => file.path.replace(/^src\//, '@/').replace(/(\/index)?\.tsx?$/, '')),
			...bundle.dependencies.map((dependency) => dependency.slice(0, dependency.lastIndexOf('@'))),
			'react',
		];
		for (const [, spec] of usage.matchAll(/from '([^']+)'/g)) expect(available).toContain(spec);
	});

	it('segue os imports e lista pacotes e tokens do Button', () => {
		const { files, dependencies, css } = getComponentBundle('button');

		expect(files[0].path).toBe('src/artiux/components/button/index.tsx');
		expect(files.map((file) => file.path)).toEqual(
			expect.arrayContaining(['src/lib/utils.ts', 'src/artiux/utils/getColors.ts', 'src/artiux/components/icons/index.tsx'])
		);
		expect(dependencies.join(' ')).toMatch(/clsx@.*tailwind-merge@/);
		expect(css).toContain('--color-primary: var(--primary);');
		expect(css).toMatch(/:root \{[^}]*--primary: oklch/);
		expect(css).toContain("@source inline('{bg-,text-");
		expect(css).not.toContain('--color-chart-1');
	});

	it('inclui o CSS de view transitions só para quem usa', () => {
		expect(getComponentBundle('circle-transition').css).toContain('::view-transition-new(root)');
		expect(getComponentBundle('switch').css).not.toContain('::view-transition');
	});

	it('monta o prompt com todas as seções', () => {
		const prompt = buildPrompt(getComponentBundle('button'), "\n<Button variant='primary' />\n", [
			{ property: 'variant', type: "'primary' | 'ghost'", description: 'Estilo.' },
		]);

		for (const heading of ['Passos', 'Dependências', 'Tokens', 'Exemplo de uso', 'Props', 'Código-fonte']) {
			expect(prompt).toContain(`\n## ${heading}\n`);
		}
		expect(prompt).toContain("| variant | 'primary' \\| 'ghost' | - | Estilo. |");
		expect(prompt).toContain("<Button variant='primary' />");
	});
});
