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

	it('preserva a ref do filho', () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<RippleContainer>
				<button ref={ref}>Clique</button>
			</RippleContainer>
		);
		expect(ref.current).toBe(screen.getByRole('button'));
	});

	it('ref de callback: não reanexa a cada onda e respeita o cleanup', () => {
		const cleanup = vi.fn();
		const ref = vi.fn(() => cleanup);
		const { unmount } = render(
			<RippleContainer>
				<button ref={ref}>Clique</button>
			</RippleContainer>
		);
		fireEvent.click(screen.getByRole('button'));
		expect(ripples()).toHaveLength(1);
		expect(ref).toHaveBeenCalledTimes(1);
		unmount();
		expect(ref).toHaveBeenCalledTimes(1);
		expect(cleanup).toHaveBeenCalledTimes(1);
	});

	it('ref de callback sem cleanup recebe null ao desmontar', () => {
		const ref = vi.fn((_: HTMLButtonElement | null) => {});
		const { unmount } = render(
			<RippleContainer>
				<button ref={ref}>Clique</button>
			</RippleContainer>
		);
		unmount();
		expect(ref).toHaveBeenCalledTimes(2);
		expect(ref).toHaveBeenLastCalledWith(null);
	});
});
