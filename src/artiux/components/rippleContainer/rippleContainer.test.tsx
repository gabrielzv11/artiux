import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { RippleContainer } from './rippleContainer';

const ripples = () => screen.getByRole('button').querySelectorAll('span');

describe('RippleContainer', () => {
	it('mantém o filho, suas classes e seu onClick', () => {
		const onClick = vi.fn();
		render(
			<RippleContainer>
				<button className='extra' onClick={onClick}>
					Clique
				</button>
			</RippleContainer>
		);
		expect(screen.getByRole('button', { name: 'Clique' })).toHaveClass('extra', 'relative', 'overflow-hidden');
		expect(ripples()).toHaveLength(0);
		fireEvent.click(screen.getByRole('button'));
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('cria uma onda por clique, com a cor pedida, e as remove', async () => {
		vi.useFakeTimers();
		render(
			<RippleContainer color='rgb(255, 0, 0)'>
				<button>Clique</button>
			</RippleContainer>
		);
		fireEvent.click(screen.getByRole('button'));
		fireEvent.click(screen.getByRole('button'));
		expect(ripples()).toHaveLength(2);
		expect(ripples()[0]).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' });

		await act(() => vi.advanceTimersByTimeAsync(2000));
		expect(ripples()).toHaveLength(0);
	});

	// BUG conhecido: cloneElement troca a ref do filho pela interna.
	it.fails('preserva a ref do filho', () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<RippleContainer>
				<button ref={ref}>Clique</button>
			</RippleContainer>
		);
		expect(ref.current).toBe(screen.getByRole('button'));
	});
});
