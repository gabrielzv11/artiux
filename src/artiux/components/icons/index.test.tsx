import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Icon } from '.';

const svg = (container: HTMLElement) => container.querySelector('svg')!;

describe('Icon', () => {
	it.each([
		[undefined, '20'],
		[null, '20'],
		['xs', '12'],
		['sm', '16'],
		['md', '20'],
		['lg', '24'],
		['xl', '32'],
	] as const)('tamanho %s → %spx', (size, expected) => {
		const { container } = render(<Icon icon='check' size={size} />);
		expect(svg(container)).toHaveAttribute('width', expected);
	});

	it('repassa nome, classe e atributos', () => {
		const { container } = render(<Icon icon='search' className='extra' strokeWidth={3} aria-label='Buscar' />);
		expect(svg(container)).toHaveAttribute('data-icon', 'search');
		expect(svg(container)).toHaveAttribute('stroke-width', '3');
		expect(svg(container)).toHaveAttribute('aria-label', 'Buscar');
		expect(svg(container)).toHaveClass('select-none', 'extra');
	});
});
