import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '.';

const button = () => screen.getByRole('button');

describe('Button', () => {
	it('renderiza o conteúdo e dispara onClick uma vez', () => {
		const onClick = vi.fn();
		render(<Button onClick={onClick}>Salvar</Button>);
		expect(button()).toHaveTextContent('Salvar');
		fireEvent.click(button());
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('type é button por padrão e pode ser submit', () => {
		const { rerender } = render(<Button>Salvar</Button>);
		expect(button()).toHaveAttribute('type', 'button');
		rerender(<Button type='submit'>Salvar</Button>);
		expect(button()).toHaveAttribute('type', 'submit');
	});

	it.each([
		['primary', ['bg-destructive', 'text-white']],
		['secondary', ['bg-destructive/15', 'text-destructive']],
		['ghost', ['text-destructive', 'rounded-none']],
	] as const)('variante %s aplica a cor', (variant, classes) => {
		render(
			<Button variant={variant} color='destructive'>
				Salvar
			</Button>
		);
		expect(button()).toHaveClass(...classes);
		expect(button()).toHaveAttribute('data-variant', variant);
	});

	it.each([
		['lg', 'px-4'],
		['sm', 'px-3'],
		[undefined, 'px-4'],
	] as const)('tamanho %s', (size, expected) => {
		render(
			<Button size={size} className='extra'>
				Salvar
			</Button>
		);
		expect(button()).toHaveClass(expected, 'extra');
	});

	it.each(['disabled', 'loading'] as const)('%s bloqueia o clique', (prop) => {
		const onClick = vi.fn();
		render(
			<Button onClick={onClick} {...{ [prop]: true }}>
				Salvar
			</Button>
		);
		expect(button()).toBeDisabled();
		fireEvent.click(button());
		expect(onClick).not.toHaveBeenCalled();
	});

	it.each([
		['left', 'firstElementChild'],
		['right', 'lastElementChild'],
	] as const)('ornamento à %s', (ornamentPosition, edge) => {
		const { container } = render(
			<Button ornament='check' ornamentPosition={ornamentPosition}>
				<b>Salvar</b>
			</Button>
		);
		expect(container.querySelectorAll('[data-icon]')).toHaveLength(1);
		expect(screen.getByText('Salvar').parentElement![edge]).toHaveAttribute('data-icon', 'check');
	});

	it.each([{ variant: 'ghost' }, { forceTextCentered: true }] as const)('centraliza o texto com um ícone invisível (%o)', (props) => {
		const { container } = render(
			<Button ornament='check' {...props}>
				Salvar
			</Button>
		);
		const [left, right] = container.querySelectorAll('[data-icon="check"]');
		expect(left).toHaveClass('opacity-100');
		expect(right).toHaveClass('opacity-0');
	});

	// BUG conhecido: {...props} vem depois de disabled={loading || ...} e o sobrescreve.
	it.fails('loading vence disabled={false}', () => {
		render(
			<Button loading disabled={false}>
				Salvar
			</Button>
		);
		expect(button()).toBeDisabled();
	});
});
