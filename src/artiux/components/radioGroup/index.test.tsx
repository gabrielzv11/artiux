import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RadioGroup, RadioGroupItem, type RadioGroupProps } from '.';

function setup(props: RadioGroupProps = {}, disabledItem?: string) {
	const onValueChange = vi.fn();
	const view = render(
		<RadioGroup onValueChange={onValueChange} {...props}>
			{['a', 'b', 'c'].map((value) => (
				<RadioGroupItem key={value} value={value} aria-label={value} disabled={value === disabledItem || undefined} />
			))}
		</RadioGroup>
	);
	return { onValueChange, ...view };
}

const radio = (name: string) => screen.getByRole('radio', { name });
const press = (key: string) => fireEvent.keyDown(screen.getByRole('radiogroup'), { key });

describe('RadioGroup', () => {
	it('começa sem seleção e seleciona no clique', () => {
		const { onValueChange } = setup();
		screen.getAllByRole('radio').forEach((el) => expect(el).not.toBeChecked());
		fireEvent.click(radio('b'));
		expect(radio('b')).toBeChecked();
		expect(onValueChange).toHaveBeenCalledExactlyOnceWith('b');
	});

	it('defaultValue marca o item e só ele recebe Tab', () => {
		setup({ defaultValue: 'b' });
		expect(radio('b')).toBeChecked();
		expect(['a', 'b', 'c'].map((v) => radio(v).tabIndex)).toEqual([-1, 0, -1]);
	});

	it('controlado só muda quando value muda', () => {
		const { onValueChange, rerender } = setup({ value: 'a' });
		fireEvent.click(radio('b'));
		expect(onValueChange).toHaveBeenCalledWith('b');
		expect(radio('a')).toBeChecked();

		rerender(
			<RadioGroup value='c'>
				<RadioGroupItem value='c' aria-label='c' />
			</RadioGroup>
		);
		expect(radio('c')).toBeChecked();
	});

	it.each([
		['vertical', 'ArrowDown', 'ArrowUp', 'ArrowRight'],
		['horizontal', 'ArrowRight', 'ArrowLeft', 'ArrowDown'],
	] as const)('%s navega pelas setas, com volta, e ignora o outro eixo', (orientation, next, prev, other) => {
		const { onValueChange } = setup({ orientation, defaultValue: 'b' });
		press(next);
		expect(radio('c')).toBeChecked();
		expect(radio('c')).toHaveFocus();
		press(next);
		expect(radio('a')).toBeChecked();
		press(prev);
		expect(radio('c')).toBeChecked();

		onValueChange.mockClear();
		press(other);
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it('disabled bloqueia clique e teclado', () => {
		const { onValueChange } = setup({ disabled: true, defaultValue: 'a' });
		fireEvent.click(radio('b'));
		press('ArrowDown');
		expect(onValueChange).not.toHaveBeenCalled();
		expect(radio('a')).toBeChecked();
	});

	it('item disabled não é selecionado no clique', () => {
		const { onValueChange } = setup({}, 'b');
		fireEvent.click(radio('b'));
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it('onClick com preventDefault cancela a seleção', () => {
		render(
			<RadioGroup>
				<RadioGroupItem value='a' aria-label='a' onClick={(e) => e.preventDefault()} />
			</RadioGroup>
		);
		fireEvent.click(radio('a'));
		expect(radio('a')).not.toBeChecked();
	});

	it('expõe os atributos ARIA', () => {
		setup({ required: true, orientation: 'horizontal' });
		const group = screen.getByRole('radiogroup');
		expect(group).toHaveAttribute('aria-required', 'true');
		expect(group).toHaveAttribute('aria-orientation', 'horizontal');
	});

	it('item fora do grupo lança erro', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<RadioGroupItem value='a' />)).toThrow('RadioGroupItem must be used within a RadioGroup');
	});

	it('setas pulam item disabled', () => {
		setup({ defaultValue: 'a' }, 'b');
		press('ArrowDown');
		expect(radio('c')).toBeChecked();
	});

	it('sem seleção, ArrowUp vai para o último', () => {
		setup();
		press('ArrowUp');
		expect(radio('c')).toBeChecked();
	});

	it('com o selecionado desabilitado, navega a partir dele', () => {
		setup({ defaultValue: 'b' }, 'b');
		press('ArrowDown');
		expect(radio('c')).toBeChecked();
	});

	it('com todos desabilitados, as setas não fazem nada', () => {
		const onValueChange = vi.fn();
		render(
			<RadioGroup defaultValue='a' onValueChange={onValueChange}>
				<RadioGroupItem value='a' aria-label='a' disabled />
				<RadioGroupItem value='b' aria-label='b' disabled />
			</RadioGroup>
		);
		press('ArrowDown');
		press('ArrowUp');
		expect(onValueChange).not.toHaveBeenCalled();
	});
});
