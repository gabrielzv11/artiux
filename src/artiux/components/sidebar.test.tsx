import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Sidebar, useSidebar, type NavItem } from './sidebar';

const nav = vi.hoisted(() => ({ pathname: '/', push: vi.fn() }));

vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: nav.push }) }));
vi.mock('@iconify/react', () => ({ Icon: ({ icon }: { icon: string }) => <svg data-icon={icon} /> }));
vi.mock('@/components/link', () => ({
	Link: ({ onClick, ...props }: React.ComponentProps<'a'>) => (
		<a
			{...props}
			onClick={(e) => {
				e.preventDefault();
				onClick?.(e);
			}}
		/>
	),
}));

const navItems: NavItem[] = [
	{ type: 'header', label: 'ArtIux', href: '/inicio' },
	{ label: 'Início', href: '/', icon: 'home' },
	{ type: 'separator' },
	{
		type: 'group',
		label: 'Componentes',
		items: [
			{ label: 'Botão', href: '/botao' },
			{ label: 'Calendário', href: '/calendario' },
		],
	},
	{ type: 'group', label: 'Textos', href: '/textos', items: [{ label: 'Split Text', href: '/split' }] },
	{ type: 'footer', label: 'v1.0' },
];

function State() {
	const { state, isMobile, openMobile } = useSidebar();
	return <output>{isMobile ? `mobile-${openMobile}` : state}</output>;
}

function setup(props: React.ComponentProps<typeof Sidebar.Provider> = {}) {
	return render(
		<Sidebar.Provider navItems={navItems} {...props}>
			<State />
			<Sidebar.Trigger />
		</Sidebar.Provider>
	);
}

const state = () => screen.getByRole('status', { hidden: true }).textContent;
const shortcut = (key: string) => fireEvent.keyDown(window, { key, ctrlKey: true });
const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`)!;

beforeEach(() => {
	nav.pathname = '/';
	nav.push.mockReset();
	document.cookie = 'sidebar_state=; max-age=0; path=/';
});

describe('Sidebar: navegação', () => {
	it('renderiza cabeçalho, grupos, separador e rodapé', () => {
		setup();
		expect(screen.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
			['ArtIux', '/inicio'],
			['Início', '/'],
			['Botão', '/botao'],
			['Calendário', '/calendario'],
			['Textos', '/textos'],
			['Split Text', '/split'],
		]);
		expect(screen.getByRole('separator')).toBeInTheDocument();
		expect(slot('sidebar-footer')).toHaveTextContent('v1.0');
	});

	it('destaca o item da rota atual', () => {
		nav.pathname = '/botao';
		setup();
		expect(screen.getByRole('link', { name: 'Botão' })).toHaveAttribute('data-active', 'true');
		expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('data-active', 'false');
	});

	it.each([
		['sem link', 'Componentes', 'Botão'],
		['com link', 'Toggle group', 'Split Text'],
	])('recolhe o grupo %s', async (_, button, link) => {
		setup();
		const toggle = screen.getByRole('button', { name: button });
		expect(toggle).toHaveAttribute('aria-expanded', 'true');
		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await waitFor(() => expect(screen.queryByRole('link', { name: link })).not.toBeInTheDocument());
	});
});

describe('Sidebar: abrir e fechar', () => {
	it('alterna pelo trigger, pela borda e por Ctrl+B, e grava o cookie', () => {
		setup();
		expect(state()).toBe('expanded');
		fireEvent.click(slot('sidebar-trigger'));
		expect(state()).toBe('collapsed');
		expect(document.cookie).toContain('sidebar_state=false');

		fireEvent.click(slot('sidebar-rail'));
		expect(state()).toBe('expanded');
		expect(document.cookie).toContain('sidebar_state=true');

		shortcut('b');
		expect(state()).toBe('collapsed');
	});

	it('ignora "b" sem Ctrl/Cmd', () => {
		setup();
		fireEvent.keyDown(window, { key: 'b' });
		expect(state()).toBe('expanded');
	});

	it('defaultOpen={false} começa recolhida', () => {
		setup({ defaultOpen: false });
		expect(state()).toBe('collapsed');
		expect(slot('sidebar')).toHaveAttribute('data-collapsible', 'icon');
	});

	it('controlada só muda quando open muda', () => {
		const onOpenChange = vi.fn();
		setup({ open: true, onOpenChange });
		fireEvent.click(slot('sidebar-trigger'));
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
		expect(state()).toBe('expanded');
	});

	it('collapsible none não tem borda de arrasto', () => {
		setup({ collapsible: 'none' });
		expect(slot('sidebar-rail')).toBeNull();
	});
});

describe('Sidebar: mobile', () => {
	it('abre num drawer e fecha ao navegar', async () => {
		window.innerWidth = 500;
		setup();
		expect(state()).toBe('mobile-false');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		fireEvent.click(slot('sidebar-trigger'));
		const drawer = await screen.findByRole('dialog', { name: 'Sidebar' });
		expect(state()).toBe('mobile-true');

		fireEvent.click(within(drawer).getByRole('link', { name: 'Botão' }));
		expect(state()).toBe('mobile-false');
	});
});

describe('Sidebar: busca', () => {
	const placeholder = 'Buscar artigo ou categoria...';
	const open = () => {
		setup();
		fireEvent.click(screen.getByRole('button', { name: /Buscar/ }));
		return screen.findByPlaceholderText(placeholder);
	};
	const results = () => screen.queryAllByRole('option', { hidden: true }).map((el) => el.textContent);

	it('lista os itens dos grupos e as categorias', async () => {
		await open();
		expect(results()).toEqual(['Botão', 'Calendário', 'Split Text', '#Componentes', '#Textos']);
	});

	it('abre e fecha com Ctrl+K', async () => {
		setup();
		shortcut('k');
		expect(await screen.findByPlaceholderText(placeholder)).toBeInTheDocument();
		shortcut('k');
		await waitFor(() => expect(screen.queryByPlaceholderText(placeholder)).not.toBeInTheDocument());
	});

	it('navega para o item escolhido e fecha', async () => {
		await open();
		fireEvent.click(screen.getByRole('option', { name: 'Calendário', hidden: true }));
		expect(nav.push).toHaveBeenCalledExactlyOnceWith('/calendario');
		await waitFor(() => expect(screen.queryByPlaceholderText(placeholder)).not.toBeInTheDocument());
	});

	it('filtra por nome', async () => {
		fireEvent.change(await open(), { target: { value: 'split' } });
		await waitFor(() => expect(results()).toEqual(['Split Text']));
	});

	it('clicar na categoria filtra por ela', async () => {
		await open();
		fireEvent.click(screen.getByRole('option', { name: '#Componentes', hidden: true }));
		await waitFor(() => expect(results().sort()).toEqual(['#Componentes', 'Botão', 'Calendário']));
	});

	it('mostra aviso sem resultados', async () => {
		fireEvent.change(await open(), { target: { value: 'zzz' } });
		expect(await screen.findByText('Sem resultados.')).toBeInTheDocument();
	});
});

describe('Sidebar: partes', () => {
	const parts = [
		['Content', Sidebar.Content, 'sidebar-content'],
		['Footer', Sidebar.Footer, 'sidebar-footer'],
		['Group', Sidebar.Group, 'sidebar-group'],
		['GroupAction', Sidebar.GroupAction, 'sidebar-group-action'],
		['GroupContent', Sidebar.GroupContent, 'sidebar-group-content'],
		['GroupLabel', Sidebar.GroupLabel, 'sidebar-group-label'],
		['Header', Sidebar.Header, 'sidebar-header'],
		['Inset', Sidebar.Inset, 'sidebar-inset'],
		['Menu', Sidebar.Menu, 'sidebar-menu'],
		['MenuAction', Sidebar.MenuAction, 'sidebar-menu-action'],
		['MenuBadge', Sidebar.MenuBadge, 'sidebar-menu-badge'],
		['MenuItem', Sidebar.MenuItem, 'sidebar-menu-item'],
		['MenuSub', Sidebar.MenuSub, 'sidebar-menu-sub'],
		['MenuSubButton', Sidebar.MenuSubButton, 'sidebar-menu-sub-button'],
		['MenuSubItem', Sidebar.MenuSubItem, 'sidebar-menu-sub-item'],
	] as [string, React.ComponentType<any>, string][];

	it.each(parts)('%s renderiza filhos e mescla className', (_, Part, name) => {
		render(<Part className='extra'>Parte</Part>);
		expect(slot(name)).toHaveTextContent('Parte');
		expect(slot(name)).toHaveClass('extra');
	});

	it.each([
		['GroupLabel', Sidebar.GroupLabel],
		['GroupAction', Sidebar.GroupAction],
		['MenuAction', Sidebar.MenuAction],
		['MenuSubButton', Sidebar.MenuSubButton],
	] as [string, React.ComponentType<any>][])('%s asChild usa o elemento filho', (_, Part) => {
		const { container } = render(
			<Part asChild>
				<em>Parte</em>
			</Part>
		);
		expect(container.firstElementChild!.tagName).toBe('EM');
	});

	it('Input renderiza o campo e mescla className', () => {
		render(<Sidebar.Input placeholder='Filtrar' className='extra' />);
		expect(screen.getByPlaceholderText('Filtrar')).toHaveClass('extra', 'h-8');
	});

	it('MenuButton mostra o tooltip com a sidebar recolhida', async () => {
		render(
			<Sidebar.Provider navItems={[]} defaultOpen={false}>
				<Sidebar.MenuButton tooltip='Dica'>Item</Sidebar.MenuButton>
			</Sidebar.Provider>
		);
		fireEvent.focus(screen.getByRole('button', { name: 'Item' }));
		expect(await screen.findByRole('tooltip')).toHaveTextContent('Dica');
	});

	it('useSidebar fora do provider lança erro', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(<State />)).toThrow('useSidebar must be used within a SidebarProvider.');
	});
});
