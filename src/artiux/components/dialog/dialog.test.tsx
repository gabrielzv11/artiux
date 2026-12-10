import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Dialog from './dialog';

function setup(props: Partial<React.ComponentProps<typeof Dialog>> = {}) {
	const onClose = vi.fn();
	const element = (open: boolean) => (
		<Dialog open={open} onClose={onClose} {...props}>
			<Dialog.Header>
				<Dialog.Title>Título</Dialog.Title>
			</Dialog.Header>
			<Dialog.Body>Corpo</Dialog.Body>
			<Dialog.Footer>Rodapé</Dialog.Footer>
		</Dialog>
	);
	return { onClose, element, ...render(element(true)) };
}

describe('Dialog', () => {
	it('renderiza as partes quando aberto', () => {
		setup();
		expect(screen.getByRole('heading', { name: 'Título' })).toBeInTheDocument();
		expect(screen.getByText('Corpo')).toBeInTheDocument();
		expect(screen.getByText('Rodapé')).toBeInTheDocument();
	});

	it('some ao fechar e trava/libera o scroll da página', async () => {
		const { rerender, element } = setup();
		expect(document.body.style.overflow).toBe('hidden');
		rerender(element(false));
		expect(document.body.style.overflow).toBe('auto');
		await waitFor(() => expect(screen.queryByText('Corpo')).not.toBeInTheDocument());
	});

	it('fecha ao clicar fora, não dentro', () => {
		const { onClose } = setup();
		fireEvent.mouseDown(screen.getByText('Corpo'));
		expect(onClose).not.toHaveBeenCalled();
		fireEvent.mouseDown(document.body);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('fechado não reage a cliques na página', () => {
		const { onClose } = setup({ open: false });
		fireEvent.mouseDown(document.body);
		expect(onClose).not.toHaveBeenCalled();
	});

	it('closeButton mostra o X que fecha', () => {
		const { onClose, container } = setup({ closeButton: true });
		fireEvent.click(container.querySelector('svg')!);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('sem closeButton não há X', () => {
		expect(setup().container.querySelector('svg')).not.toBeInTheDocument();
	});

	// BUG conhecido: falta cleanup no effect; navegar com o dialog aberto deixa a página sem scroll.
	it.fails('libera o scroll ao desmontar aberto', () => {
		setup().unmount();
		expect(document.body.style.overflow).not.toBe('hidden');
	});

	// BUG conhecido (acessibilidade): o painel não tem role="dialog".
	it.fails('expõe role dialog', () => {
		setup();
		expect(screen.getByRole('dialog')).toBeInTheDocument();
	});
});
