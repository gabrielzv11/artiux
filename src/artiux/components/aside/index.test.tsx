import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Aside } from '.';

vi.mock('animejs', () => ({
	animate: () => ({ revert: () => {} }),
	stagger: () => 0,
	utils: { random: (min: number) => min },
}));

const items = [
	{ id: 'intro', label: 'Introdução' },
	{ id: 'uso', label: 'Uso' },
];

let notify: (id: string, isIntersecting?: boolean) => void;

function setup() {
	return render(
		<>
			{items.map(({ id }) => (
				<section key={id} id={id} />
			))}
			<Aside items={items} />
		</>
	);
}

const activeLabels = () => items.map((i) => i.label).filter((label) => screen.getByText(label).classList.contains('font-medium'));

beforeEach(() => {
	vi.stubGlobal(
		'IntersectionObserver',
		class {
			constructor(callback: IntersectionObserverCallback) {
				notify = (id, isIntersecting = true) =>
					act(() =>
						callback(
							[{ isIntersecting, target: document.getElementById(id)! } as unknown as IntersectionObserverEntry],
							{} as IntersectionObserver
						)
					);
			}
			observe() {}
			disconnect() {}
		}
	);
});

describe('Aside', () => {
	it('renderiza título, âncoras e começa no primeiro item', () => {
		setup();
		expect(screen.getByText('Nesta página')).toBeInTheDocument();
		expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#intro', '#uso']);
		expect(activeLabels()).toEqual(['Introdução']);
	});

	it('aceita título customizado e lista vazia', () => {
		render(<Aside items={[]} title='Índice' />);
		expect(screen.getByText('Índice')).toBeInTheDocument();
		expect(screen.queryByRole('link')).not.toBeInTheDocument();
	});

	it('ativa o item da seção visível e ignora a que saiu', () => {
		setup();
		notify('uso');
		expect(activeLabels()).toEqual(['Uso']);
		notify('intro', false);
		expect(activeLabels()).toEqual(['Uso']);
	});

	it('clique rola até a seção e ignora o observer durante a rolagem', () => {
		vi.useFakeTimers();
		const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
		setup();

		fireEvent.click(screen.getByRole('link', { name: 'Uso' }));
		expect(scroll.mock.contexts[0]).toBe(document.getElementById('uso'));
		expect(activeLabels()).toEqual(['Uso']);

		notify('intro');
		expect(activeLabels()).toEqual(['Uso']);

		vi.advanceTimersByTime(800);
		notify('intro');
		expect(activeLabels()).toEqual(['Introdução']);
	});
});
