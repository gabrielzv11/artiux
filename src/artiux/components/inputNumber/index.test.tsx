import { act, fireEvent, render, screen } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { InputNumber, type InputNumberProps } from '.';

type Form = { qtd?: number };

function setup(value?: number, props: Partial<InputNumberProps<Form>> = {}) {
	let form!: UseFormReturn<Form>;
	function Wrapper() {
		form = useForm<Form>({ defaultValues: { qtd: value } });
		return <InputNumber name='qtd' control={form.control} {...props} />;
	}
	const view = render(<Wrapper />);
	return { ...view, qtd: () => form.getValues('qtd'), setQtd: (v: number) => act(() => form.setValue('qtd', v)) };
}

const minus = () => screen.getByRole('button', { name: 'Diminuir valor' });
const plus = () => screen.getByRole('button', { name: 'Aumentar valor' });

describe('InputNumber', () => {
	it('incrementa e decrementa pelo step', () => {
		const { qtd } = setup(10, { step: 5 });
		fireEvent.click(plus());
		expect(qtd()).toBe(15);
		fireEvent.click(minus());
		fireEvent.click(minus());
		expect(qtd()).toBe(5);
	});

	it('não passa dos limites e desabilita os botões', () => {
		const { qtd } = setup(4, { min: 3, max: 6, step: 5 });
		fireEvent.click(plus());
		expect(qtd()).toBe(6);
		expect(plus()).toBeDisabled();
		fireEvent.click(minus());
		expect(qtd()).toBe(3);
		expect(minus()).toBeDisabled();
		expect(plus()).toBeEnabled();
	});

	it('usa min quando o campo não tem valor', () => {
		const { container } = setup(undefined, { min: 7 });
		expect(container).toHaveTextContent('7');
		expect(minus()).toBeDisabled();
	});

	it('disabled bloqueia os dois botões', () => {
		setup(5, { disabled: true });
		expect(minus()).toBeDisabled();
		expect(plus()).toBeDisabled();
	});

	it('formata o valor exibido sem alterar o do formulário', () => {
		const { container, qtd } = setup(5, { formatter: (v) => `${v}kg`, size: 'sm' });
		expect(container).toHaveTextContent('5kg');
		expect(qtd()).toBe(5);
	});

	it('acompanha mudanças externas do formulário', () => {
		const { setQtd, qtd } = setup(5);
		setQtd(50);
		fireEvent.click(plus());
		expect(qtd()).toBe(51);
	});
});
