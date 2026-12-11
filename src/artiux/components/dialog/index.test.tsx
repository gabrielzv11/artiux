import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from '.';

function setup(props: Partial<React.ComponentProps<typeof Dialog>> = {}) {
	const onClose = vi.fn();
	const element = (open: boolean) => (
		<Dialog open={open} onClose={onClose} {...props}>
			<DialogHeader>
				<DialogTitle>Título</DialogTitle>
			</DialogHeader>
			<DialogBody>Corpo</DialogBody>
			<DialogFooter>Rodapé</DialogFooter>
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
		expect(document.body).toHaveAttribute('data-scroll-locked');
		rerender(element(false));
		await waitFor(() => expect(screen.queryByText('Corpo')).not.toBeInTheDocument());
		expect(document.body).not.toHaveAttribute('data-scroll-locked');
	});

	it('fecha ao clicar fora, não dentro', async () => {
		const { onClose } = setup();
		// O Radix só passa a ouvir cliques fora no próximo tick.
		await new Promise((resolve) => setTimeout(resolve));
		await userEvent.click(screen.getByText('Corpo'));
		expect(onClose).not.toHaveBeenCalled();
		await userEvent.click(screen.getByRole('dialog').parentElement!);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('closeOnOutsideClick={false} não fecha ao clicar fora, mas fecha com Esc', async () => {
		const { onClose } = setup({ closeOnOutsideClick: false });
		await new Promise((resolve) => setTimeout(resolve));
		await userEvent.click(screen.getByRole('dialog').parentElement!);
		expect(onClose).not.toHaveBeenCalled();
		await userEvent.keyboard('{Escape}');
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('fecha com Esc', async () => {
		const { onClose } = setup();
		await userEvent.keyboard('{Escape}');
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('prende o foco e o devolve ao fechar', async () => {
		const trigger = document.body.appendChild(document.createElement('button'));
		trigger.focus();
		const { rerender, element } = setup({ closeButton: true });
		const close = screen.getByRole('button', { name: 'Fechar' });
		expect(close).toHaveFocus();
		await userEvent.tab();
		expect(close).toHaveFocus();
		rerender(element(false));
		await waitFor(() => expect(trigger).toHaveFocus());
		trigger.remove();
	});

	it('mantém o painel montado durante a animação de saída', async () => {
		const { rerender, element } = setup();
		rerender(element(false));
		expect(screen.getByText('Corpo')).toBeInTheDocument();
		await waitFor(() => expect(screen.queryByText('Corpo')).not.toBeInTheDocument());
	});

	it('repassa className e props ao painel', () => {
		setup({ className: 'max-w-4xl', id: 'painel' });
		expect(screen.getByRole('dialog')).toHaveClass('max-w-4xl');
		expect(screen.getByRole('dialog')).not.toHaveClass('max-w-lg');
		expect(screen.getByRole('dialog')).toHaveAttribute('id', 'painel');
	});

	it('fechado não reage a cliques na página', async () => {
		const { onClose } = setup({ open: false });
		await userEvent.click(document.body);
		expect(onClose).not.toHaveBeenCalled();
	});

	it('closeButton mostra o X que fecha', async () => {
		const { onClose } = setup({ closeButton: true });
		await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('sem closeButton não há X', () => {
		setup();
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	it('libera o scroll ao desmontar aberto', () => {
		setup().unmount();
		expect(document.body).not.toHaveAttribute('data-scroll-locked');
	});

	it('expõe role dialog com o título como nome', () => {
		setup();
		expect(screen.getByRole('dialog', { name: 'Título' })).toBeInTheDocument();
	});
});
