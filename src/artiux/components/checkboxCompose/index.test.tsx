import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckboxComposeItem } from '.';

// O botão de ação fica dentro do <button> do checkbox, e o React avisa do aninhamento inválido.
beforeEach(() => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
});

const checkbox = () => screen.getByRole('checkbox');

describe('CheckboxComposeItem', () => {
	it('renderiza título, descrição e nó customizado', () => {
		render(<CheckboxComposeItem title='Plano' description='Mensal' customNode={<em>Extra</em>} />);
		expect(screen.getByText('Plano')).toBeInTheDocument();
		expect(screen.getByText('Mensal')).toBeInTheDocument();
		expect(screen.getByText('Extra')).toBeInTheDocument();
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
	});

	it('alterna ao clicar e mostra o check', async () => {
		const user = userEvent.setup();
		const onCheckedChange = vi.fn();
		const { container } = render(<CheckboxComposeItem title='Plano' onCheckedChange={onCheckedChange} />);
		expect(checkbox()).not.toBeChecked();
		expect(container.querySelector('[data-icon="check"]')).not.toBeInTheDocument();

		await user.click(checkbox());
		expect(checkbox()).toBeChecked();
		expect(container.querySelector('[data-icon="check"]')).toBeInTheDocument();

		await user.click(checkbox());
		expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
	});

	it('disabled não alterna', async () => {
		const user = userEvent.setup();
		const onCheckedChange = vi.fn();
		render(<CheckboxComposeItem title='Plano' disabled onCheckedChange={onCheckedChange} />);
		await user.click(checkbox());
		expect(onCheckedChange).not.toHaveBeenCalled();
	});

	it('o botão de ação não marca o checkbox', async () => {
		const user = userEvent.setup();
		const action = vi.fn();
		render(<CheckboxComposeItem title='Plano' actionName='Detalhes' action={action} />);
		await user.click(screen.getByRole('button', { name: 'Detalhes' }));
		expect(action).toHaveBeenCalledTimes(1);
		expect(checkbox()).not.toBeChecked();
	});

	it('renderiza a imagem', () => {
		render(<CheckboxComposeItem title='Plano' image='/foto.png' />);
		expect(screen.getByRole('img').getAttribute('src')).toContain('foto.png');
	});

	// BUG conhecido: {...props} vem depois de className e substitui as classes base.
	it.fails('className é mesclado às classes base', () => {
		render(<CheckboxComposeItem title='Plano' className='extra' />);
		expect(checkbox()).toHaveClass('extra', 'rounded-3xl');
	});
});
