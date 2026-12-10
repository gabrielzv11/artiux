import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import BubbleButton from './bubbleButton';

beforeEach(() => {
	vi.useFakeTimers();
});

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const bubbles = () => screen.queryAllByTestId('bolha').length;
const button = () => screen.getByRole('button');

describe('BubbleButton', () => {
	it('solta 10 bolhas no clique e as remove depois de 1,2s', () => {
		const onClick = vi.fn();
		render(
			<BubbleButton loading={false} onClick={onClick} bubbleIcon={<i data-testid='bolha' />}>
				Estourar
			</BubbleButton>
		);
		expect(bubbles()).toBe(0);

		fireEvent.click(button());
		expect(onClick).toHaveBeenCalledTimes(1);
		expect(bubbles()).toBe(10);

		advance(1200);
		expect(bubbles()).toBe(0);
	});

	it('não solta bolhas novas durante o cooldown de 300ms', () => {
		render(
			<BubbleButton loading={false} bubbleIcon={<i data-testid='bolha' />}>
				Estourar
			</BubbleButton>
		);
		fireEvent.click(button());
		fireEvent.click(button());
		expect(bubbles()).toBe(10);

		advance(300);
		fireEvent.click(button());
		expect(bubbles()).toBe(20);
	});

	it('loading desabilita e mostra o spinner', () => {
		const { container } = render(<BubbleButton loading>Estourar</BubbleButton>);
		expect(button()).toBeDisabled();
		expect(container.querySelector('svg.animate-spin')).toBeInTheDocument();
	});

	it('respeita disabled e className', () => {
		render(
			<BubbleButton loading={false} disabled className='extra'>
				Estourar
			</BubbleButton>
		);
		expect(button()).toBeDisabled();
		expect(button()).toHaveClass('extra');
	});

	// BUG conhecido: só onClick, disabled e className chegam ao <button>.
	it.fails('repassa atributos nativos', () => {
		render(
			<BubbleButton loading={false} aria-label='Estourar bolhas'>
				Estourar
			</BubbleButton>
		);
		expect(button()).toHaveAttribute('aria-label', 'Estourar bolhas');
	});
});
