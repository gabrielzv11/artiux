import { act, fireEvent, render, screen } from '@testing-library/react';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AnimatedForm from './animatedForm';

const advance = (ms: number) => act(async () => vi.advanceTimersByTime(ms));
async function go(button: string) {
	fireEvent.click(screen.getByRole('button', { name: button }));
	await advance(300);
}

beforeEach(() => {
	vi.useFakeTimers();
});

describe('AnimatedForm', () => {
	it('percorre os passos e só mostra Voltar depois do primeiro', async () => {
		render(<AnimatedForm />);
		expect(screen.getByLabelText('Endereço de e-mail')).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument();

		await go('Próximo');
		expect(screen.getByLabelText('Nome')).toBeInTheDocument();
		expect(screen.queryByLabelText('Endereço de e-mail')).not.toBeInTheDocument();

		await go('Próximo');
		expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
		expect(screen.queryByRole('button', { name: 'Próximo' })).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument();
	});

	it('mantém o que foi digitado ao avançar e voltar', async () => {
		render(<AnimatedForm />);
		fireEvent.change(screen.getByLabelText('Endereço de e-mail'), { target: { value: 'ana@exemplo.com' } });
		await go('Próximo');
		await go('Voltar');
		expect(screen.getByLabelText('Endereço de e-mail')).toHaveValue('ana@exemplo.com');
	});

	it('enviar o formulário antes do fim só avança um passo', async () => {
		const success = vi.spyOn(toast, 'success');
		const { container } = render(<AnimatedForm />);
		fireEvent.submit(container.querySelector('form')!);
		await advance(0);
		await advance(1300);
		expect(screen.getByLabelText('Nome')).toBeInTheDocument();
		expect(success).not.toHaveBeenCalled();
	});

	it('no último passo mostra o carregamento e depois o toast', async () => {
		const success = vi.spyOn(toast, 'success');
		const { container } = render(<AnimatedForm />);
		await go('Próximo');
		await go('Próximo');
		fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
		await advance(0);
		expect(container.querySelector('[data-loading="true"]')).toBeDisabled();
		expect(success).not.toHaveBeenCalled();

		await advance(1000);
		expect(success).toHaveBeenCalledExactlyOnceWith('Simulação de conta!');
		expect(screen.getByRole('button', { name: 'Criar conta' })).toBeEnabled();
	});
});
