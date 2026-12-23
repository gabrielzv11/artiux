import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from '.';

// Só o início do nome: sem CSS, o jsdom junta rótulo e atalho sem espaço.
const menuItem = (name: string) => screen.getByRole('menuitem', { name: new RegExp(`^${name}`) });

describe('DropdownMenu', () => {
	function setup() {
		const onSelect = vi.fn();
		const onDisabledSelect = vi.fn();
		render(
			<DropdownMenu>
				<DropdownMenuTrigger>Abrir</DropdownMenuTrigger>
				<DropdownMenuContent className='extra'>
					<DropdownMenuItem icon={<svg data-testid='icone' />} shortcut='Ctrl+C' onSelect={onSelect}>
						Copiar
					</DropdownMenuItem>
					<DropdownMenuItem disabled onSelect={onDisabledSelect}>
						Colar
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuSub>
						<DropdownMenuSubTrigger>Mais</DropdownMenuSubTrigger>
						<DropdownMenuSubContent>
							<DropdownMenuItem>Renomear</DropdownMenuItem>
						</DropdownMenuSubContent>
					</DropdownMenuSub>
					<DropdownMenuItem destructive>Excluir</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		);
		return { user: userEvent.setup(), onSelect, onDisabledSelect, trigger: screen.getByText('Abrir') };
	}

	it('abre no clique com ícone, atalho, separador e className no painel', async () => {
		const { user, trigger } = setup();
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();

		await user.click(trigger);
		expect(screen.getByRole('menu').firstElementChild).toHaveClass('extra');
		expect(menuItem('Copiar')).toContainElement(screen.getByTestId('icone'));
		expect(menuItem('Copiar')).toHaveTextContent('Ctrl+C');
		expect(screen.getByRole('separator')).toBeInTheDocument();
		expect(menuItem('Excluir')).toHaveClass('text-destructive');
		expect(menuItem('Copiar')).not.toHaveClass('text-destructive');
	});

	it('seleciona o item e fecha', async () => {
		const { user, trigger, onSelect } = setup();
		await user.click(trigger);
		await user.click(menuItem('Copiar'));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();
	});

	it('teclado pula o item disabled, abre o submenu e Escape devolve o foco', async () => {
		const { user, trigger, onDisabledSelect } = setup();
		await user.tab();
		await user.keyboard('{Enter}');
		await waitFor(() => expect(menuItem('Copiar')).toHaveFocus());

		await user.keyboard('{ArrowDown}');
		await waitFor(() => expect(menuItem('Mais')).toHaveFocus());
		await user.keyboard('{ArrowRight}');
		await waitFor(() => expect(menuItem('Renomear')).toHaveFocus());

		await user.keyboard('{Escape}');
		await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
		expect(trigger).toHaveFocus();
		expect(onDisabledSelect).not.toHaveBeenCalled();
	});

	it('item disabled não seleciona nem fecha o menu', async () => {
		const { user, trigger, onDisabledSelect } = setup();
		await user.click(trigger);
		expect(menuItem('Colar')).toHaveAttribute('aria-disabled', 'true');
		fireEvent.click(menuItem('Colar'));
		expect(onDisabledSelect).not.toHaveBeenCalled();
		expect(screen.getByRole('menu')).toBeInTheDocument();
	});
});

describe('ContextMenu', () => {
	function setup() {
		const onSelect = vi.fn();
		const onContextMenu = vi.fn();
		render(
			<ContextMenu>
				<ContextMenuTrigger onContextMenu={onContextMenu}>Área</ContextMenuTrigger>
				<ContextMenuContent className='extra'>
					<ContextMenuItem shortcut='F2' onSelect={onSelect}>
						Renomear
					</ContextMenuItem>
					<ContextMenuSeparator />
					<ContextMenuSub>
						<ContextMenuSubTrigger>Mais</ContextMenuSubTrigger>
						<ContextMenuSubContent>
							<ContextMenuItem destructive>Excluir</ContextMenuItem>
						</ContextMenuSubContent>
					</ContextMenuSub>
				</ContextMenuContent>
			</ContextMenu>
		);
		return { onSelect, onContextMenu, open: (clientY = 0) => fireEvent.contextMenu(screen.getByText('Área'), { clientY }) };
	}

	// O jsdom não calcula layout: posiciona só o elemento que o teste precisa.
	function mockTop(selector: string, top: number) {
		const original = Element.prototype.getBoundingClientRect;
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			return this.matches(selector) ? new DOMRect(0, top, 0, 0) : original.call(this);
		});
	}

	it('abre no clique direito, seleciona e fecha', async () => {
		const user = userEvent.setup();
		const { open, onSelect, onContextMenu } = setup();
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();

		open();
		expect(onContextMenu).toHaveBeenCalledTimes(1);
		expect(screen.getByRole('menu').firstElementChild).toHaveClass('extra');
		expect(screen.getByRole('separator')).toBeInTheDocument();

		await user.click(menuItem('Renomear'));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole('menu')).not.toBeInTheDocument();
	});

	it.each([
		['down', 'no cursor', 300],
		['up', 'acima do cursor', 100],
	])('anima para %s quando o menu fica %s', async (dir, _, top) => {
		mockTop('[role="menu"]', top);
		setup().open(300);
		await waitFor(() => expect(screen.getByRole('menu')).toHaveAttribute('data-dir', dir));
	});

	it.each([
		['down', 0],
		['up', 300],
	])('submenu anima para %s conforme a posição do gatilho', async (dir, triggerTop) => {
		mockTop('[aria-haspopup="menu"]', triggerTop);
		setup().open();
		fireEvent.click(menuItem('Mais'));
		const submenu = (await screen.findByText('Excluir')).closest('[role="menu"]');
		await waitFor(() => expect(submenu).toHaveAttribute('data-dir', dir));
		expect(screen.getByText('Excluir').closest('[role="menuitem"]')).toHaveClass('text-destructive');
	});
});
