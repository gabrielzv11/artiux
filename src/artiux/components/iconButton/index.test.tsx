import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { IconButton } from '.';

const button = () => screen.getByRole('button', { name: 'Buscar' });

describe('IconButton', () => {
	it('renderiza o ícone e dispara onClick', () => {
		const onClick = vi.fn();
		const { container } = render(<IconButton aria-label='Buscar' icon='search' iconClassname='extra' onClick={onClick} />);
		expect(container.querySelector('[data-icon="search"]')).toHaveClass('size-6', 'extra');
		fireEvent.click(button());
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it.each([
		['primary', 'bg-info'],
		['secondary', 'bg-info/15'],
		['ghost', 'rounded-none'],
	] as const)('variante %s', (variant, expected) => {
		render(<IconButton aria-label='Buscar' icon='search' variant={variant} color='info' size='sm' className='extra' />);
		expect(button()).toHaveClass(expected, 'text-sm', 'extra');
	});

	it.each(['disabled', 'loading'] as const)('%s bloqueia o clique', (prop) => {
		const onClick = vi.fn();
		render(<IconButton aria-label='Buscar' icon='search' onClick={onClick} {...{ [prop]: true }} />);
		fireEvent.click(button());
		expect(button()).toBeDisabled();
		expect(onClick).not.toHaveBeenCalled();
	});

	// BUG conhecido: {...props} vem depois de disabled={loading || ...} e o sobrescreve.
	it.fails('loading vence disabled={false}', () => {
		render(<IconButton aria-label='Buscar' icon='search' loading disabled={false} />);
		expect(button()).toBeDisabled();
	});

	// BUG conhecido: diferente do Button, não define type e acaba submetendo formulários.
	it.fails('type é button por padrão', () => {
		render(<IconButton aria-label='Buscar' icon='search' />);
		expect(button()).toHaveAttribute('type', 'button');
	});
});
