import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RadioComposeItem, type RadioComposeItemProps } from '.';
import { RadioGroup } from '../radioGroup';

// O botão de ação fica dentro do <button> do radio, e o React avisa do aninhamento inválido.
beforeEach(() => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
});

function setup(props: Partial<RadioComposeItemProps> = {}) {
	const onValueChange = vi.fn();
	const view = render(
		<RadioGroup onValueChange={onValueChange}>
			<RadioComposeItem title='Mensal' value='mensal' {...props} />
			<RadioComposeItem title='Anual' value='anual' />
		</RadioGroup>
	);
	return { onValueChange, ...view };
}

const radio = (name: RegExp) => screen.getByRole('radio', { name });

describe('RadioComposeItem', () => {
	it('renderiza título e descrição', () => {
		setup({ description: 'Cobrado todo mês' });
		expect(radio(/Mensal/)).toHaveTextContent('Cobrado todo mês');
	});

	it('seleciona um de cada vez', () => {
		const { onValueChange } = setup();
		fireEvent.click(radio(/Mensal/));
		expect(radio(/Mensal/)).toBeChecked();
		fireEvent.click(radio(/Anual/));
		expect(radio(/Mensal/)).not.toBeChecked();
		expect(onValueChange.mock.calls).toEqual([['mensal'], ['anual']]);
	});

	it('o botão de ação não seleciona o radio', () => {
		const action = vi.fn();
		const { onValueChange } = setup({ actionName: 'Detalhes', action });
		fireEvent.click(screen.getByRole('button', { name: 'Detalhes' }));
		expect(action).toHaveBeenCalledTimes(1);
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it('disabled não seleciona', () => {
		const { onValueChange } = setup({ disabled: true });
		fireEvent.click(radio(/Mensal/));
		expect(radio(/Mensal/)).toBeDisabled();
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it('fora do RadioGroup lança erro', () => {
		expect(() => render(<RadioComposeItem title='x' value='x' />)).toThrow('RadioComposeItem must be used within a RadioGroup');
	});
});
