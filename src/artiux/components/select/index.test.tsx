import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
	type SelectContentProps,
	type SelectProps,
} from '.';

function setup(props: SelectProps = {}, contentProps: SelectContentProps = {}) {
	return render(
		<Select {...props}>
			<SelectTrigger className='extra' ornament='search'>
				<SelectValue placeholder='Escolha' />
			</SelectTrigger>
			<SelectContent {...contentProps}>
				<SelectGroup>
					<SelectLabel>Frutas</SelectLabel>
					<SelectItem value='ma'>Maçã</SelectItem>
					<SelectItem value={2}>Banana</SelectItem>
					<SelectItem value='uv' disabled>
						Uva
					</SelectItem>
				</SelectGroup>
			</SelectContent>
		</Select>
	);
}

describe('Select (desktop)', () => {
	const trigger = () => screen.getByRole('combobox', { hidden: true });

	it('mostra placeholder e ornamento', () => {
		const { container } = setup();
		expect(trigger()).toHaveTextContent('Escolha');
		expect(trigger()).toHaveClass('extra');
		expect(container.querySelector('[data-icon="search"]')).toBeInTheDocument();
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	});

	it('mostra o rótulo do defaultValue mesmo fechado', () => {
		setup({ defaultValue: '2' });
		expect(trigger()).toHaveTextContent('Banana');
	});

	it('abre, seleciona e fecha', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const onOpenChange = vi.fn();
		setup({ onValueChange, onOpenChange });

		await user.click(trigger());
		expect(screen.getByText('Frutas')).toBeInTheDocument();
		await user.click(screen.getByRole('option', { name: 'Banana' }));

		expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2');
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
		await waitFor(() => expect(trigger()).toHaveTextContent('Banana'));
		await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
	});

	it('funciona pelo teclado', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		setup({ onValueChange });
		await user.tab();
		expect(trigger()).toHaveFocus();
		await user.keyboard('{Enter}');
		await screen.findByRole('listbox');
		await user.keyboard('{ArrowDown}{Enter}');
		expect(onValueChange).toHaveBeenCalledTimes(1);
	});

	it('item disabled não é selecionável', () => {
		setup({ defaultOpen: true });
		expect(screen.getByRole('option', { name: 'Uva' })).toHaveAttribute('aria-disabled', 'true');
	});

	it('controlado só muda quando value muda', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		setup({ value: 'ma', defaultOpen: true, onValueChange });
		await user.click(screen.getByRole('option', { name: 'Banana' }));
		expect(onValueChange).toHaveBeenCalledWith('2');
		expect(trigger()).toHaveTextContent('Maçã');
	});

	it('open controlado chama onOpenChange sem abrir sozinho', async () => {
		const user = userEvent.setup();
		const onOpenChange = vi.fn();
		setup({ open: false, onOpenChange });
		await user.click(trigger());
		expect(onOpenChange).toHaveBeenCalledWith(true);
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	});

	it('partes fora do Select lançam erro', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<SelectValue />)).toThrow('devem ser usados dentro de <Select>');
	});
});

describe('Select (mobile)', () => {
	function setupMobile(...args: Parameters<typeof setup>) {
		window.innerWidth = 500;
		return setup(...args);
	}

	it('abre o drawer e seleciona pelo botão', async () => {
		const onValueChange = vi.fn();
		const onOpenChange = vi.fn();
		setupMobile({ onValueChange, onOpenChange }, { title: 'Frutas da estação', description: 'Só uma' });

		const trigger = screen.getByRole('button', { name: 'Escolha' });
		fireEvent.click(trigger);
		expect(await screen.findByText('Frutas da estação')).toBeInTheDocument();
		expect(screen.getByText('Só uma')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Uva' })).toBeDisabled();

		fireEvent.click(screen.getByRole('button', { name: 'Banana' }));
		expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2');
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
		await waitFor(() => expect(trigger).toHaveTextContent('Banana'));
	});

	it('content customizado só aplica o valor ao confirmar', async () => {
		const onValueChange = vi.fn();
		const onOpenChange = vi.fn();
		setupMobile(
			{ open: true, onValueChange, onOpenChange },
			{
				content: ({ tempValue, setTempValue, confirm, close }) => (
					<>
						<output>{tempValue ?? 'nada'}</output>
						<button onClick={() => setTempValue('ma')}>Pré-selecionar</button>
						<button onClick={confirm}>Confirmar</button>
						<button onClick={close}>Cancelar</button>
					</>
				),
			}
		);

		fireEvent.click(await screen.findByText('Cancelar'));
		fireEvent.click(screen.getByText('Confirmar')); // sem valor temporário
		expect(onOpenChange.mock.calls).toEqual([[false], [false]]);

		fireEvent.click(screen.getByText('Pré-selecionar'));
		expect(screen.getByText('ma')).toBeInTheDocument();
		expect(onValueChange).not.toHaveBeenCalled();

		fireEvent.click(screen.getByText('Confirmar'));
		expect(onValueChange).toHaveBeenCalledExactlyOnceWith('ma');
	});
});
