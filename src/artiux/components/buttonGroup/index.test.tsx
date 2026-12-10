import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '.';

const buttons = ['A', 'B', 'C'].map((label) => <button key={label}>{label}</button>);

describe('ButtonGroup', () => {
	it.each([
		['horizontal', 'vertical'],
		['vertical', 'horizontal'],
	] as const)('%s coloca separadores perpendiculares entre os itens', (orientation, separator) => {
		render(<ButtonGroup orientation={orientation}>{buttons}</ButtonGroup>);
		expect(screen.getByRole('group')).toHaveAttribute('data-orientation', orientation);
		const separators = screen.getAllByRole('separator');
		expect(separators).toHaveLength(2);
		separators.forEach((el) => expect(el).toHaveAttribute('aria-orientation', separator));
		expect(screen.getByRole('group').lastElementChild).toHaveTextContent('C');
	});

	it('showSeparator={false} remove os separadores', () => {
		render(<ButtonGroup showSeparator={false}>{buttons}</ButtonGroup>);
		expect(screen.queryByRole('separator')).not.toBeInTheDocument();
	});

	it('ignora filhos nulos ao contar separadores', () => {
		render(
			<ButtonGroup>
				<button>A</button>
				{null}
				{false}
			</ButtonGroup>
		);
		expect(screen.queryByRole('separator')).not.toBeInTheDocument();
	});

	it('ButtonGroupText vira o filho com asChild', () => {
		const { rerender } = render(<ButtonGroupText>R$</ButtonGroupText>);
		expect(screen.getByText('R$').tagName).toBe('DIV');

		rerender(
			<ButtonGroupText asChild className='extra'>
				<label>R$</label>
			</ButtonGroupText>
		);
		expect(screen.getByText('R$').tagName).toBe('LABEL');
		expect(screen.getByText('R$')).toHaveClass('bg-muted', 'extra');
	});

	it('ButtonGroupSeparator é vertical por padrão', () => {
		render(<ButtonGroupSeparator />);
		expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
	});
});
