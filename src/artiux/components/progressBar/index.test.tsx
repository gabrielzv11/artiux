import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ProgressBar } from '.';

const fill = (container: HTMLElement) => container.querySelector<HTMLElement>('[style]')!;

describe('ProgressBar', () => {
	it.each([
		[40, '40%'],
		[-10, '0%'],
		[150, '100%'],
	])('sem animação, progress=%i preenche %s', (progress, width) => {
		const { container } = render(<ProgressBar progress={progress} animated={false} />);
		expect(fill(container)).toHaveStyle({ width });
	});

	it('animado parte de 0 e vai ao valor depois de 100ms', () => {
		vi.useFakeTimers();
		const { container } = render(<ProgressBar progress={60} />);
		expect(fill(container)).toHaveStyle({ width: '0%' });
		act(() => vi.advanceTimersByTime(100));
		expect(fill(container)).toHaveStyle({ width: '60%' });
	});

	it('acompanha mudanças de progress', () => {
		const { container, rerender } = render(<ProgressBar progress={10} animated={false} />);
		rerender(<ProgressBar progress={90} animated={false} />);
		expect(fill(container)).toHaveStyle({ width: '90%' });
	});

	it.each(['top', 'bottom', 'left', 'right'] as const)('mostra o rótulo uma vez em %s', (labelPosition) => {
		render(<ProgressBar progress={40} labelPosition={labelPosition} />);
		expect(screen.getAllByText('40%')).toHaveLength(1);
	});

	it('labelPosition none esconde o rótulo', () => {
		render(<ProgressBar progress={40} labelPosition='none' />);
		expect(screen.queryByText('40%')).not.toBeInTheDocument();
	});

	it('aplica as classes customizadas', () => {
		const { container } = render(<ProgressBar progress={40} className='raiz' backgroundClassName='fundo' fillClassName='barra' />);
		expect(container.firstElementChild).toHaveClass('raiz');
		expect(fill(container)).toHaveClass('barra');
		expect(fill(container).parentElement).toHaveClass('fundo');
	});
});
