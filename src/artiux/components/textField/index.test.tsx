import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TextField, type TextFieldProps } from '.';

type Form = { campo: any };

function setup(value: unknown = '', props: Partial<TextFieldProps<Form>> = {}) {
	let form!: UseFormReturn<Form>;
	function Wrapper() {
		form = useForm<Form>({ defaultValues: { campo: value } });
		return <TextField name='campo' control={form.control} {...props} />;
	}
	const view = render(<Wrapper />);
	return { ...view, campo: () => form.getValues('campo'), setCampo: (v: unknown) => act(() => form.setValue('campo', v)) };
}

const input = () => screen.getByRole('textbox');
const shown = () => (input() as HTMLInputElement).value.replace(/\s/g, ' ');

describe('TextField', () => {
	it('funciona sem formulário', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		const ref = createRef<HTMLInputElement>();
		render(<TextField ref={ref} name='campo' id='x' type='email' placeholder='E-mail' onChange={onChange} />);

		await user.type(input(), 'oi');
		expect(input()).toHaveValue('oi');
		expect(onChange).toHaveBeenCalledTimes(2);
		expect(ref.current).toBe(input());
		expect(input()).toHaveAttribute('name', 'campo');
		expect(input()).toHaveAttribute('type', 'email');
		expect(input()).toHaveAttribute('id', 'x');
		expect(input()).toHaveAttribute('placeholder', 'E-mail');
	});

	it('lê e escreve no formulário via control', async () => {
		const user = userEvent.setup();
		const { campo } = setup('Ana');
		expect(input()).toHaveValue('Ana');
		await user.type(input(), 's');
		expect(campo()).toBe('Anas');
	});

	it('usa o FormProvider quando não recebe control', () => {
		function Wrapper() {
			const form = useForm({ defaultValues: { campo: 'do contexto' } });
			return (
				<FormProvider {...form}>
					<TextField name='campo' />
				</FormProvider>
			);
		}
		render(<Wrapper />);
		expect(input()).toHaveValue('do contexto');
	});

	it('chama onBlur', () => {
		const onBlur = vi.fn();
		setup('', { onBlur });
		fireEvent.blur(input());
		expect(onBlur).toHaveBeenCalledTimes(1);
	});

	it.each([
		[false, 'text-muted-foreground'],
		[true, 'text-destructive'],
	])('helperText com error=%s', (error, expected) => {
		setup('', { helperText: 'Dica', error });
		expect(screen.getByText('Dica')).toHaveClass(expected);
		expect(input().classList.contains('bg-destructive/10')).toBe(error);
	});

	it.each([
		['left', 'pl-12', 'left-4'],
		['right', 'pr-12', 'right-4'],
	] as const)('ornamento à %s', (ornamentPosition, padding, position) => {
		const { container } = setup('', { ornament: 'search', ornamentPosition, size: 'sm', className: 'extra' });
		expect(input()).toHaveClass(padding, 'extra');
		expect(container.querySelector('[data-icon="search"]')!.parentElement).toHaveClass(position);
	});

	it('aplica a máscara', () => {
		const { campo } = setup('', { mask: '999-99' });
		fireEvent.change(input(), { target: { value: '12345' } });
		expect(input()).toHaveValue('123-45');
		expect(campo()).toBe('123-45');
	});

	describe('customType currency', () => {
		// O sync do valor inicial chama setState durante o render do Controller; o React só avisa.
		beforeEach(() => {
			vi.spyOn(console, 'error').mockImplementation(() => {});
		});

		it('exibe em reais e guarda número', () => {
			const { campo } = setup(0, { customType: 'currency' });
			fireEvent.change(input(), { target: { value: '123456' } });
			expect(shown()).toBe('R$ 1.234,56');
			expect(campo()).toBe(1234.56);
		});

		it('formata o valor inicial e acompanha mudanças externas', () => {
			const { setCampo } = setup(19.9, { customType: 'currency' });
			expect(shown()).toBe('R$ 19,90');
			setCampo(5);
			expect(shown()).toBe('R$ 5,00');
		});
	});

	it('chama onChange também com control', () => {
		const onChange = vi.fn();
		setup('', { onChange });
		fireEvent.change(input(), { target: { value: 'a' } });
		expect(onChange).toHaveBeenCalled();
	});

	it('disabled funciona com máscara', () => {
		setup('', { mask: '999', disabled: true });
		expect(input()).toBeDisabled();
	});

	it.each([{ customType: 'currency' }, { mask: '999' }] as const)('chama onChange uma vez e atualiza o formulário com %o', (props) => {
		const onChange = vi.fn();
		const { campo } = setup('', { ...props, onChange });
		fireEvent.change(input(), { target: { value: '123' } });
		expect(onChange).toHaveBeenCalledOnce();
		expect(campo()).toBe('mask' in props ? '123' : 1.23);
	});
});
