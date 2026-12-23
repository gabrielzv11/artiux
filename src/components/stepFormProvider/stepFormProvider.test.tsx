import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import StepFormProvider from './stepFormProvider';

const forms = ['Um', 'Dois', 'Três'].map((label) => <p key={label}>{label}</p>);
const animationOf = (label: string) => screen.getByText(label).parentElement!.style.animation;
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
	vi.useFakeTimers();
});

describe('StepFormProvider', () => {
	it('começa no passo informado, sem animação', () => {
		render(<StepFormProvider forms={forms} actualForm={1} />);
		expect(screen.getByText('Dois')).toBeInTheDocument();
		expect(screen.queryByText('Um')).not.toBeInTheDocument();
		expect(animationOf('Dois')).toBe('');
	});

	it.each([
		['avançar', 0, 1, 'slideOutLeft', 'slideInRight'],
		['voltar', 1, 0, 'slideOutRight', 'slideInLeft'],
	])('ao %s mostra os dois passos até a animação terminar', (_, from, to, out, enter) => {
		const labels = ['Um', 'Dois'];
		const { rerender } = render(<StepFormProvider forms={forms} actualForm={from} />);
		rerender(<StepFormProvider forms={forms} actualForm={to} />);
		expect(animationOf(labels[from])).toContain(out);
		expect(animationOf(labels[to])).toContain(enter);

		advance(299);
		expect(screen.getByText(labels[from])).toBeInTheDocument();
		advance(1);
		expect(screen.queryByText(labels[from])).not.toBeInTheDocument();
		expect(animationOf(labels[to])).toBe('');
	});

	it('trocar de passo no meio da animação termina no último pedido', () => {
		const { rerender } = render(<StepFormProvider forms={forms} actualForm={0} />);
		rerender(<StepFormProvider forms={forms} actualForm={1} />);
		advance(150);
		rerender(<StepFormProvider forms={forms} actualForm={2} />);
		advance(299);
		expect(screen.getByText('Um')).toBeInTheDocument();
		advance(1);
		expect(screen.getByText('Três')).toBeInTheDocument();
		expect(screen.queryByText('Um')).not.toBeInTheDocument();
		expect(screen.queryByText('Dois')).not.toBeInTheDocument();
	});
});
