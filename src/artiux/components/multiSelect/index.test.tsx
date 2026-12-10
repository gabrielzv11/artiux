import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { MultiSelect, type MultiSelectProps } from '.';

const options = [
	{ value: 'ma', label: 'Maçã' },
	{ value: 'ba', label: 'Banana' },
	{ value: 'uv', label: 'Uva' },
];

function setup(values?: string[], props: Partial<MultiSelectProps> & { ref?: React.Ref<HTMLDivElement> } = {}) {
	let form!: UseFormReturn<any>;
	function Wrapper() {
		form = useForm({ defaultValues: { frutas: values } });
		return <MultiSelect name='frutas' control={form.control} options={options} {...props} />;
	}
	const view = render(<Wrapper />);
	return { ...view, frutas: () => form.getValues('frutas'), user: userEvent.setup() };
}

const dialog = () => screen.getByRole('dialog');
const option = (name: string) => within(dialog()).getByRole('button', { name });

describe('MultiSelect (desktop)', () => {
	it('mostra o placeholder e abre ao clicar', async () => {
		const { user } = setup();
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		await user.click(screen.getByText('Selecionar'));
		options.forEach(({ label }) => expect(option(label)).toBeInTheDocument());
	});

	it('marca e desmarca opções', async () => {
		const { user, frutas } = setup();
		await user.click(screen.getByText('Selecionar'));
		await user.click(option('Maçã'));
		await user.click(option('Uva'));
		expect(frutas()).toEqual(['ma', 'uv']);
		await user.click(option('Maçã'));
		expect(frutas()).toEqual(['uv']);
	});

	it('filtra pela busca, sem diferenciar maiúsculas', async () => {
		const { user } = setup();
		await user.click(screen.getByText('Selecionar'));
		const search = screen.getByPlaceholderText('Buscar...');

		await user.type(search, 'BAN');
		expect(option('Banana')).toBeInTheDocument();
		expect(within(dialog()).queryByRole('button', { name: 'Uva' })).not.toBeInTheDocument();

		await user.type(search, 'xyz');
		expect(screen.getByText('Nenhuma opção encontrada')).toBeInTheDocument();
	});

	it('maxSelections bloqueia as demais, mas permite desmarcar', async () => {
		const { user, frutas, container } = setup(['ma'], { maxSelections: 2 });
		await user.click(container.querySelector('[data-icon="chevron-down"]')!);
		expect(screen.getByText('1 de 2 selecionados')).toBeInTheDocument();

		await user.click(option('Banana'));
		expect(option('Uva')).toBeDisabled();
		expect(option('Maçã')).toBeEnabled();
		await user.click(option('Maçã'));
		expect(frutas()).toEqual(['ba']);
	});

	it('remove uma seleção pelo chip e todas pelo X, sem abrir', async () => {
		const { user, frutas, container } = setup(['ma', 'ba', 'uv']);
		await user.click(screen.getByText('Banana'));
		expect(frutas()).toEqual(['ma', 'uv']);

		await user.click(container.querySelector('button:has(> [data-icon="x"])')!);
		expect(frutas()).toEqual([]);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(await screen.findByText('Selecionar')).toBeInTheDocument();
	});

	it('mostra o próprio valor quando a opção não existe', () => {
		setup(['kiwi']);
		expect(screen.getByText('kiwi')).toBeInTheDocument();
	});

	it('disabled não abre', async () => {
		const { user } = setup([], { disabled: true });
		await user.click(screen.getByText('Selecionar'));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('encaminha a ref', () => {
		const ref = createRef<HTMLDivElement>();
		setup([], { ref });
		expect(ref.current).toBeInstanceOf(HTMLDivElement);
	});
});

describe('MultiSelect (mobile)', () => {
	it('encaminha a ref', () => {
		window.innerWidth = 500;
		const ref = createRef<HTMLDivElement>();
		setup([], { ref });
		expect(ref.current).toBeInstanceOf(HTMLDivElement);
	});

	it('abre o drawer, seleciona, filtra e confirma', async () => {
		window.innerWidth = 500;
		const { frutas } = setup([], { title: 'Frutas', description: 'Escolha', maxSelections: 1 });

		fireEvent.click(screen.getByText('Selecionar'));
		expect(await screen.findByRole('dialog', { name: 'Frutas' })).toHaveAccessibleDescription('Escolha');

		fireEvent.click(option('Maçã'));
		expect(frutas()).toEqual(['ma']);
		fireEvent.click(option('Uva')); // limite atingido
		expect(frutas()).toEqual(['ma']);

		fireEvent.change(screen.getByPlaceholderText('Buscar...'), { target: { value: 'uva' } });
		expect(within(dialog()).queryByRole('button', { name: 'Banana' })).not.toBeInTheDocument();

		fireEvent.click(option('Confirmar'));
		await waitFor(() => expect(document.querySelector('[role="dialog"][data-state="open"]')).toBeNull());
	});

	it('disabled não abre', () => {
		window.innerWidth = 500;
		setup([], { disabled: true });
		fireEvent.click(screen.getByText('Selecionar'));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});
});
