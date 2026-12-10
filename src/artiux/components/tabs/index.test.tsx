import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Tabs } from '.';

const tabs = [
	{ title: 'Prévia', value: 'previa', content: <p>Conteúdo da prévia</p> },
	{ title: 'Código', value: 'codigo', content: <p>Conteúdo do código</p> },
];

const tab = (name: string) => screen.getByRole('button', { name });

describe('Tabs', () => {
	it('começa na primeira aba', () => {
		render(<Tabs tabs={tabs} />);
		expect(screen.getByText('Conteúdo da prévia')).toBeInTheDocument();
		expect(screen.queryByText('Conteúdo do código')).not.toBeInTheDocument();
	});

	it('troca o conteúdo, avisa e mantém a ordem dos títulos', async () => {
		const user = userEvent.setup();
		const onTabChange = vi.fn();
		render(<Tabs tabs={tabs} onTabChange={onTabChange} activeTabClassName='ativa' />);
		expect(tab('Prévia').querySelector('.ativa')).toBeInTheDocument();

		await user.click(tab('Código'));
		expect(screen.getByText('Conteúdo do código')).toBeInTheDocument();
		expect(screen.queryByText('Conteúdo da prévia')).not.toBeInTheDocument();
		expect(onTabChange).toHaveBeenCalledExactlyOnceWith(tabs[1]);
		expect(tab('Código').querySelector('.ativa')).toBeInTheDocument();
		expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Prévia', 'Código']);
	});

	it('defaultValue inexistente cai na primeira aba', () => {
		render(<Tabs tabs={tabs} defaultValue='nao-existe' />);
		expect(screen.getByText('Conteúdo da prévia')).toBeInTheDocument();
	});

	// BUG conhecido: a aba fica destacada, mas o conteúdo continua sendo o da primeira.
	it.fails('defaultValue mostra o conteúdo da aba', () => {
		render(<Tabs tabs={tabs} defaultValue='codigo' />);
		expect(screen.getByText('Conteúdo do código')).toBeInTheDocument();
	});

	// BUG conhecido (acessibilidade): só reage a onPointerUp.
	it.fails('troca de aba pelo teclado', async () => {
		const user = userEvent.setup();
		render(<Tabs tabs={tabs} />);
		tab('Código').focus();
		await user.keyboard('{Enter}');
		expect(screen.getByText('Conteúdo do código')).toBeInTheDocument();
	});
});
