import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Accordion, type AccordionProps } from '.';

function setup(props: AccordionProps = {}) {
	return render(
		<Accordion {...props}>
			{['a', 'b'].map((value) => (
				<Accordion.Item key={value} value={value}>
					<Accordion.Trigger>
						Título {value}
						<Accordion.Chevron />
					</Accordion.Trigger>
					<Accordion.Content>Conteúdo {value}</Accordion.Content>
				</Accordion.Item>
			))}
		</Accordion>
	);
}

const trigger = (value: string) => screen.getByRole('button', { name: `Título ${value}` });

describe('Accordion', () => {
	it('começa fechado e abre/fecha ao clicar', async () => {
		const user = userEvent.setup();
		setup();
		expect(trigger('a')).toHaveAttribute('aria-expanded', 'false');
		expect(screen.queryByText('Conteúdo a')).not.toBeInTheDocument();

		await user.click(trigger('a'));
		expect(trigger('a')).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByText('Conteúdo a')).toBeInTheDocument();

		await user.click(trigger('a'));
		expect(trigger('a')).toHaveAttribute('aria-expanded', 'false');
		await waitFor(() => expect(screen.queryByText('Conteúdo a')).not.toBeInTheDocument());
	});

	it.each([
		['string', 'b', ['false', 'true']],
		['array', ['a', 'b'], ['true', 'true']],
	])('abre os itens de defaultValue (%s)', (_, defaultValue, expected) => {
		setup({ defaultValue });
		expect(['a', 'b'].map((v) => trigger(v).getAttribute('aria-expanded'))).toEqual(expected);
	});

	it('multiple mantém vários abertos e emite a lista', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		setup({ onValueChange });

		await user.click(trigger('a'));
		await user.click(trigger('b'));
		await user.click(trigger('a'));
		expect(onValueChange.mock.calls).toEqual([[['a']], [['a', 'b']], [['b']]]);
	});

	it('single fecha o anterior e emite string', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		setup({ type: 'single', defaultValue: 'a', onValueChange });

		await user.click(trigger('b'));
		expect(trigger('a')).toHaveAttribute('aria-expanded', 'false');
		expect(trigger('b')).toHaveAttribute('aria-expanded', 'true');

		await user.click(trigger('b'));
		expect(onValueChange.mock.calls).toEqual([['b'], ['']]);
	});

	it('controlado só muda quando value muda', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		setup({ value: ['a'], onValueChange });

		await user.click(trigger('b'));
		expect(onValueChange).toHaveBeenCalledWith(['a', 'b']);
		expect(trigger('b')).toHaveAttribute('aria-expanded', 'false');
	});

	it('lança erro quando as partes são usadas fora do contexto', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<Accordion.Item value='a' />)).toThrow('Accordion.Item must be used within Accordion');
		expect(() => render(<Accordion.Trigger />)).toThrow('useAccordionItem must be used within Accordion.Item');
	});
});
