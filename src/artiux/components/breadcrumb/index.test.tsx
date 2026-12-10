import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Breadcrumb } from '.';

const pathname = vi.hoisted(() => ({ value: '/' }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));
vi.mock('@/components/link', () => ({
	Link: ({ href, children, className }: React.ComponentProps<'a'>) => (
		<a href={href} className={className}>
			{children}
		</a>
	),
}));

describe('Breadcrumb', () => {
	it.each(['/', '/components'])('não renderiza com menos de 2 segmentos (%s)', (path) => {
		const { container } = render(<Breadcrumb pathname={path} />);
		expect(container).toBeEmptyDOMElement();
	});

	it('usa o pathname real, com links humanizados e o último como texto', () => {
		pathname.value = '/components/text-animations/splitText';
		const { container } = render(<Breadcrumb />);

		expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
		expect(screen.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
			['Components', '/components'],
			['Text Animations', '/components/text-animations'],
		]);
		expect(screen.getByText('Split Text').tagName).toBe('SPAN');
		expect(container.querySelectorAll('[data-icon="chevron-right"]')).toHaveLength(2);
	});

	it('prop pathname sobrescreve o real', () => {
		pathname.value = '/a/b';
		render(<Breadcrumb pathname='/docs/button' />);
		expect(screen.getByText('Button')).toBeInTheDocument();
		expect(screen.queryByText('B')).not.toBeInTheDocument();
	});

	it('onNavigate troca links por botões', () => {
		const onNavigate = vi.fn();
		render(<Breadcrumb pathname='/docs/ui/button' onNavigate={onNavigate} />);

		expect(screen.queryByRole('link')).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: 'Ui' }));
		expect(onNavigate).toHaveBeenCalledExactlyOnceWith('/docs/ui');
	});

	it.each(['bounce', 'slide'] as const)('variante contained com animação %s', (animation) => {
		render(<Breadcrumb pathname='/docs/button' variant='contained' animation={animation} speed={2} />);
		expect(screen.getByRole('link', { name: 'Docs' })).toHaveClass('bg-primary/5');
		expect(screen.getByText('Button')).toHaveClass('bg-primary/10');
	});
});
