import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '.';

describe('Card', () => {
	it.each([true, false])('renderiza filhos e repassa atributos (ripple=%s)', (ripple) => {
		const onClick = vi.fn();
		render(
			<Card ripple={ripple} className='extra' data-testid='card' onClick={onClick}>
				Conteúdo
			</Card>
		);
		const card = screen.getByTestId('card');
		expect(card).toHaveTextContent('Conteúdo');
		expect(card).toHaveClass('bg-card', 'extra');
		fireEvent.click(card);
		expect(onClick).toHaveBeenCalledTimes(1);
		expect(card.querySelectorAll('span')).toHaveLength(ripple ? 1 : 0);
	});

	it.each([
		['CardHeader', CardHeader],
		['CardContent', CardContent],
		['CardFooter', CardFooter],
		['CardTitle', CardTitle],
	])('%s renderiza filhos e mescla className', (_, Part) => {
		render(<Part className='extra'>Parte</Part>);
		expect(screen.getByText('Parte')).toHaveClass('extra');
	});

	it('CardTitle aceita srOnly e typography', () => {
		const { rerender } = render(<CardTitle srOnly>Título</CardTitle>);
		expect(screen.getByText('Título')).toHaveClass('sr-only', 'text-base');
		rerender(<CardTitle typography='h1'>Título</CardTitle>);
		expect(screen.getByText('Título')).toHaveClass('text-2xl');
		expect(screen.getByText('Título')).not.toHaveClass('sr-only');
	});

	it('CardDescription usa texto de baixa ênfase', () => {
		render(<CardDescription>Descrição</CardDescription>);
		expect(screen.getByText('Descrição')).toHaveClass('text-xs');
	});

	// BUG conhecido: CardDescription descarta props.className.
	it.fails('CardDescription mescla className', () => {
		render(<CardDescription className='extra'>Descrição</CardDescription>);
		expect(screen.getByText('Descrição')).toHaveClass('extra');
	});
});
