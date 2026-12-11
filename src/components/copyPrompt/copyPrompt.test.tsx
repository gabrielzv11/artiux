import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { afterEach, expect, it, vi } from 'vitest';

import { CopyPrompt } from './copyPrompt';

vi.mock('next/navigation', () => ({ usePathname: () => '/components/switch' }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const bundle = {
	name: 'Switch',
	files: [{ path: 'src/switch.tsx', code: 'export const Switch = 1;' }],
	dependencies: [],
	devDependencies: [],
	css: ':root {}',
};

afterEach(() => {
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

it('copia o prompt da rota atual com o exemplo da página', async () => {
	const user = userEvent.setup();
	const fetchMock = vi.fn().mockResolvedValue(Response.json(bundle));
	vi.stubGlobal('fetch', fetchMock);
	vi.stubGlobal('ClipboardItem', undefined);
	const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();

	render(<CopyPrompt usage='<Switch checked />' />);
	await user.click(screen.getByRole('button', { name: 'Copiar prompt' }));

	await vi.waitFor(() => expect(toast.success).toHaveBeenCalled());
	expect(fetchMock).toHaveBeenCalledWith('/prompts/switch');
	expect(writeText.mock.calls[0][0]).toContain('<Switch checked />');
	expect(writeText.mock.calls[0][0]).toContain('export const Switch = 1;');
});

it('avisa quando não consegue carregar', async () => {
	const user = userEvent.setup();
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
	vi.stubGlobal('ClipboardItem', undefined);

	render(<CopyPrompt usage='' />);
	await user.click(screen.getByRole('button', { name: 'Copiar prompt' }));

	await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
	expect(toast.success).not.toHaveBeenCalled();
});
