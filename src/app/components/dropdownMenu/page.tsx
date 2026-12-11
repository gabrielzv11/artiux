'use client';

import { useState } from 'react';

import CopyCode from '@/components/copyCode/copyCode';
import { CopyPrompt } from '@/components/copyPrompt/copyPrompt';
import { ControlDropdown, Customize } from '@/components/customize/customize';
import { PropsTable } from '@/components/customize/propsTable';
import PreviewCode from '@/components/previewCode/previewCode';

import { Aside } from '@/artiux/components/aside';
import { Button } from '@/artiux/components/button';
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
} from '@/artiux/components/dropdownMenu';
import { Icon } from '@/artiux/components/icons';

const asideItems = [
	{ id: 'preview', label: 'Prévia' },
	{ id: 'props', label: 'Props' },
	{ id: 'code', label: 'Instalação' },
];

const sides = ['bottom', 'top', 'right', 'left'] as const;
const aligns = ['start', 'center', 'end'] as const;

export default function DropdownMenuComponent() {
	const [side, setSide] = useState<(typeof sides)[number]>('bottom');
	const [align, setAlign] = useState<(typeof aligns)[number]>('start');

	const previewCode = `
import { Button } from '@/artiux/components/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from '@/artiux/components/dropdownMenu';
import { Icon } from '@/artiux/components/icons';

<DropdownMenu>
	<DropdownMenuTrigger asChild>
		<Button className='w-max'>Abrir menu</Button>
	</DropdownMenuTrigger>
	<DropdownMenuContent side='${side}' align='${align}'>
		<DropdownMenuItem icon={<Icon icon='copy' />} shortcut='Ctrl+C'>Copiar</DropdownMenuItem>
		<DropdownMenuSub>
			<DropdownMenuSubTrigger icon={<Icon icon='share-2' />}>Compartilhar</DropdownMenuSubTrigger>
			<DropdownMenuSubContent>
				<DropdownMenuItem>E-mail</DropdownMenuItem>
				<DropdownMenuItem>Copiar link</DropdownMenuItem>
			</DropdownMenuSubContent>
		</DropdownMenuSub>
		<DropdownMenuSeparator />
		<DropdownMenuItem icon={<Icon icon='trash-2' />} shortcut='Del' destructive>Excluir</DropdownMenuItem>
	</DropdownMenuContent>
</DropdownMenu>

// Clique direito: mesma estrutura, com ContextMenu*
<ContextMenu>
	<ContextMenuTrigger>Clique com o botão direito</ContextMenuTrigger>
	<ContextMenuContent>
		<ContextMenuItem>Copiar</ContextMenuItem>
	</ContextMenuContent>
</ContextMenu>
`;

	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<div>
					<h1 className='mt-20 text-5xl font-bold'>Dropdown Menu</h1>
					<p className='text-muted-foreground mt-4 block text-xl'>Um menu de ações animado, aberto por botão ou clique direito</p>
					<CopyPrompt usage={previewCode} props={propRows} />
				</div>

				<section id='preview' className='my-8 scroll-mt-24'>
					<PreviewCode code={previewCode}>
						<div className='flex flex-col items-center gap-6'>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button className='w-max'>Abrir menu</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent side={side} align={align}>
									<DropdownMenuItem icon={<Icon icon='copy' />} shortcut='Ctrl+C'>
										Copiar
									</DropdownMenuItem>
									<DropdownMenuSub>
										<DropdownMenuSubTrigger icon={<Icon icon='share-2' />}>Compartilhar</DropdownMenuSubTrigger>
										<DropdownMenuSubContent>
											<DropdownMenuItem>E-mail</DropdownMenuItem>
											<DropdownMenuItem>Copiar link</DropdownMenuItem>
										</DropdownMenuSubContent>
									</DropdownMenuSub>
									<DropdownMenuSeparator />
									<DropdownMenuItem icon={<Icon icon='trash-2' />} shortcut='Del' destructive>
										Excluir
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>

							<ContextMenu>
								<ContextMenuTrigger className='border-border text-muted-foreground rounded-xl border border-dashed px-8 py-10 text-sm select-none'>
									Clique com o botão direito aqui
								</ContextMenuTrigger>
								<ContextMenuContent>
									<ContextMenuItem icon={<Icon icon='copy' />} shortcut='Ctrl+C'>
										Copiar
									</ContextMenuItem>
									<ContextMenuSub>
										<ContextMenuSubTrigger icon={<Icon icon='share-2' />}>Compartilhar</ContextMenuSubTrigger>
										<ContextMenuSubContent>
											<ContextMenuItem>E-mail</ContextMenuItem>
											<ContextMenuItem>Copiar link</ContextMenuItem>
										</ContextMenuSubContent>
									</ContextMenuSub>
									<ContextMenuSeparator />
									<ContextMenuItem icon={<Icon icon='trash-2' />} shortcut='Del' destructive>
										Excluir
									</ContextMenuItem>
								</ContextMenuContent>
							</ContextMenu>
						</div>
					</PreviewCode>
				</section>

				<section id='customize' className='my-8 scroll-mt-24'>
					<Customize>
						<ControlDropdown label='Side' value={side} options={sides} onChange={setSide} />
						<ControlDropdown label='Align' value={align} options={aligns} onChange={setAlign} />
					</Customize>
				</section>

				<section id='props' className='my-8 scroll-mt-24'>
					<PropsTable rows={propRows} />
				</section>

				<section id='code' className='my-8 scroll-mt-24'>
					<h3 className='text-2xl font-bold'>Instalação:</h3>
					<div className='mt-4 place-content-start'>
						<CopyCode
							installs='yarn add radix-ui tw-animate-css'
							code={componentCode}
							fileName='artiux/components/dropdownMenu/index.tsx'
						/>
					</div>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}

const propRows = [
	{
		property: 'side',
		type: "'top' | 'right' | 'bottom' | 'left'",
		default: "'bottom'",
		description: 'Lado do gatilho em que o DropdownMenuContent abre.',
	},
	{
		property: 'align',
		type: "'start' | 'center' | 'end'",
		default: "'start'",
		description: 'Alinhamento do DropdownMenuContent em relação ao gatilho.',
	},
	{
		property: 'sideOffset',
		type: 'number',
		default: '4',
		description: 'Distância, em pixels, entre o gatilho e o DropdownMenuContent.',
	},
	{
		property: 'icon',
		type: 'ReactNode',
		description: 'Ícone à esquerda do item ou do gatilho de submenu.',
	},
	{
		property: 'shortcut',
		type: 'string',
		description: 'Atalho exibido à direita do item (apenas visual).',
	},
	{
		property: 'destructive',
		type: 'boolean',
		default: 'false',
		description: 'Destaca o item como ação destrutiva.',
	},
	{
		property: 'onSelect',
		type: '(event: Event) => void',
		description: 'Chamado quando o item é selecionado.',
	},
];

const componentCode = `
'use client';

import { Icon } from '@/artiux/components/icons';
import { cn } from '@/lib/utils';
import { ContextMenu as ContextMenuPrimitive, DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import {
	createContext,
	useCallback,
	useContext,
	useRef,
	type ComponentPropsWithoutRef,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	type RefObject,
} from 'react';

/*
 * Animação do flyout (medida no vídeo de referência):
 * - O Content do Radix é só uma "janela" de recorte: o lado colado ao gatilho
 *   (data-side no DropdownMenu, data-dir medido no ContextMenu) corta o conteúdo, os outros três lados deixam a sombra vazar.
 * - O painel interno entra deslizando 100% da própria altura/largura a partir
 *   desse lado, em 475 ms com cubic-bezier(0.15, 0.9, 0.1, 1). Sem fade.
 * - Fechamento instantâneo: não há animação de saída, então o Presence do
 *   Radix desmonta na hora.
 */
const clipBySide = cn(
	'group outline-none',
	'data-[side=bottom]:[clip-path:inset(0_-32px_-32px_-32px)]',
	'data-[side=top]:[clip-path:inset(-32px_-32px_0_-32px)]',
	'data-[side=right]:[clip-path:inset(-32px_-32px_-32px_0)]',
	'data-[side=left]:[clip-path:inset(-32px_0_-32px_-32px)]'
);

/*
 * No ContextMenu o Radix sempre posiciona com side="right"/align="start" a
 * partir do cursor e, quando falta espaço embaixo, só *desloca* o menu para
 * cima (data-side/data-align não mudam). Então a direção é medida: depois que
 * o Radix posiciona o menu, comparamos o topo dele com o ponto de ancoragem
 * (cursor ou SubTrigger) e gravamos data-dir="down" | "up" direto no DOM,
 * antes do próximo paint. Até lá o painel fica invisível.
 */
const clipByDir = cn(
	'group outline-none',
	'data-[dir=down]:[clip-path:inset(0_-32px_-32px_-32px)]',
	'data-[dir=up]:[clip-path:inset(-32px_-32px_0_-32px)]'
);

const panelBase = cn(
	'min-w-[286px] rounded-xl border border-border/50 bg-popover p-1 text-popover-foreground',
	'shadow-[0_8px_16px_rgba(0,0,0,0.36)] will-change-transform',
	'duration-[475ms] ease-[cubic-bezier(0.15,0.9,0.1,1)] motion-reduce:animate-none!'
);

const panelBySide = cn(
	panelBase,
	'animate-in',
	'group-data-[side=bottom]:slide-in-from-top-full',
	'group-data-[side=top]:slide-in-from-bottom-full',
	'group-data-[side=right]:slide-in-from-left-full',
	'group-data-[side=left]:slide-in-from-right-full'
);

const panelByDir = cn(
	panelBase,
	'invisible group-data-[dir]:visible group-data-[dir]:animate-in',
	'group-data-[dir=down]:slide-in-from-top-full',
	'group-data-[dir=up]:slide-in-from-bottom-full'
);

/** Mede para que lado o menu abriu em relação à âncora e grava data-dir. */
function useFlyoutDirection(getAnchorY: () => number | null) {
	return useCallback(
		(node: HTMLDivElement | null) => {
			if (!node) return;
			let frame = 0;
			let tries = 0;
			const read = () => {
				const wrapper = node.parentElement;
				const positioned = wrapper && !wrapper.style.transform.includes('-200%');
				const anchorY = getAnchorY();
				if (!positioned && tries++ < 30) {
					frame = requestAnimationFrame(read);
					return;
				}
				const top = node.getBoundingClientRect().top;
				node.dataset.dir = anchorY !== null && top < anchorY - 2 ? 'up' : 'down';
			};
			read();
			return () => cancelAnimationFrame(frame);
		},
		[getAnchorY]
	);
}

const item = cn(
	'relative flex h-11 cursor-default select-none items-center gap-3 rounded-lg px-3',
	'text-sm outline-none',
	'data-[highlighted]:bg-popover-foreground/[0.08] active:bg-popover-foreground/5',
	'data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
	'data-[state=open]:bg-popover-foreground/[0.08]'
);

const destructive = 'text-destructive';
const separator = 'mx-[-4px] my-[2px] h-px bg-border/50';

type ItemContentProps = {
	icon?: ReactNode;
	shortcut?: string;
	children: ReactNode;
};

function ItemContent({ icon, shortcut, children }: ItemContentProps) {
	return (
		<>
			{icon && <span className='flex size-4 shrink-0 items-center justify-center [&_svg]:size-4'>{icon}</span>}
			<span className='flex-1 truncate'>{children}</span>
			{shortcut && <span className='ml-6 text-xs opacity-60'>{shortcut}</span>}
		</>
	);
}

type FlyoutItemProps = ItemContentProps & { destructive?: boolean; className?: string };

/* ------------------------------------------------------------------------- */
/* ContextMenu (clique direito)                                              */
/* ------------------------------------------------------------------------- */

type AnchorRef = RefObject<number | null>;
const PointerContext = createContext<AnchorRef | null>(null);
const SubAnchorContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

export function ContextMenu(props: ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Root>) {
	const pointerY = useRef<number | null>(null);
	return (
		<PointerContext.Provider value={pointerY}>
			<ContextMenuPrimitive.Root {...props} />
		</PointerContext.Provider>
	);
}

export function ContextMenuTrigger({ onContextMenu, ...props }: ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Trigger>) {
	const pointerY = useContext(PointerContext);
	return (
		<ContextMenuPrimitive.Trigger
			onContextMenu={(event: ReactMouseEvent<HTMLSpanElement>) => {
				if (pointerY) pointerY.current = event.clientY;
				onContextMenu?.(event);
			}}
			{...props}
		/>
	);
}

export function ContextMenuSub(props: ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Sub>) {
	const anchor = useRef<HTMLDivElement | null>(null);
	return (
		<SubAnchorContext.Provider value={anchor}>
			<ContextMenuPrimitive.Sub {...props} />
		</SubAnchorContext.Provider>
	);
}

export function ContextMenuContent({ children, className, ...props }: ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>) {
	const pointerY = useContext(PointerContext);
	const getAnchorY = useCallback(() => pointerY?.current ?? null, [pointerY]);
	const ref = useFlyoutDirection(getAnchorY);
	return (
		<ContextMenuPrimitive.Portal>
			<ContextMenuPrimitive.Content ref={ref} collisionPadding={8} className={clipByDir} {...props}>
				<div className={cn(panelByDir, className)}>{children}</div>
			</ContextMenuPrimitive.Content>
		</ContextMenuPrimitive.Portal>
	);
}

export function ContextMenuItem({
	icon,
	shortcut,
	children,
	destructive: isDestructive,
	className,
	...props
}: FlyoutItemProps & Omit<ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item>, 'children'>) {
	return (
		<ContextMenuPrimitive.Item className={cn(item, isDestructive && destructive, className)} {...props}>
			<ItemContent icon={icon} shortcut={shortcut}>
				{children}
			</ItemContent>
		</ContextMenuPrimitive.Item>
	);
}

export function ContextMenuSeparator() {
	return <ContextMenuPrimitive.Separator className={separator} />;
}

export function ContextMenuSubTrigger({ icon, children }: Omit<ItemContentProps, 'shortcut'>) {
	const anchor = useContext(SubAnchorContext);
	return (
		<ContextMenuPrimitive.SubTrigger ref={anchor} className={item}>
			<ItemContent icon={icon}>{children}</ItemContent>
			<Icon icon='chevron-right' className='size-4 opacity-70' />
		</ContextMenuPrimitive.SubTrigger>
	);
}

export function ContextMenuSubContent({ children, className, ...props }: ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubContent>) {
	const anchor = useContext(SubAnchorContext);
	const getAnchorY = useCallback(() => anchor?.current?.getBoundingClientRect().top ?? null, [anchor]);
	const ref = useFlyoutDirection(getAnchorY);
	return (
		<ContextMenuPrimitive.Portal>
			<ContextMenuPrimitive.SubContent
				ref={ref}

				sideOffset={6}
				alignOffset={-5}
				collisionPadding={8}
				className={clipByDir}
				{...props}
			>
				<div className={cn(panelByDir, 'min-w-[200px]', className)}>{children}</div>
			</ContextMenuPrimitive.SubContent>
		</ContextMenuPrimitive.Portal>
	);
}

/* ------------------------------------------------------------------------- */
/* DropdownMenu (botão)                                                      */
/* ------------------------------------------------------------------------- */

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;

export function DropdownMenuContent({
	children,
	className,
	sideOffset = 4,
	align = 'start',
	...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>) {
	return (
		<DropdownMenuPrimitive.Portal>
			<DropdownMenuPrimitive.Content sideOffset={sideOffset} align={align} collisionPadding={8} className={clipBySide} {...props}>
				<div className={cn(panelBySide, className)}>{children}</div>
			</DropdownMenuPrimitive.Content>
		</DropdownMenuPrimitive.Portal>
	);
}

export function DropdownMenuItem({
	icon,
	shortcut,
	children,
	destructive: isDestructive,
	className,
	...props
}: FlyoutItemProps & Omit<ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>, 'children'>) {
	return (
		<DropdownMenuPrimitive.Item className={cn(item, isDestructive && destructive, className)} {...props}>
			<ItemContent icon={icon} shortcut={shortcut}>
				{children}
			</ItemContent>
		</DropdownMenuPrimitive.Item>
	);
}

export function DropdownMenuSeparator() {
	return <DropdownMenuPrimitive.Separator className={separator} />;
}

export function DropdownMenuSubTrigger({ icon, children }: Omit<ItemContentProps, 'shortcut'>) {
	return (
		<DropdownMenuPrimitive.SubTrigger className={item}>
			<ItemContent icon={icon}>{children}</ItemContent>
			<Icon icon='chevron-right' className='size-4 opacity-70' />
		</DropdownMenuPrimitive.SubTrigger>
	);
}

export function DropdownMenuSubContent({
	children,
	className,
	...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>) {
	return (
		<DropdownMenuPrimitive.Portal>
			<DropdownMenuPrimitive.SubContent sideOffset={6} collisionPadding={8} className={clipBySide} {...props}>
				<div className={cn(panelBySide, 'min-w-[200px]', className)}>{children}</div>
			</DropdownMenuPrimitive.SubContent>
		</DropdownMenuPrimitive.Portal>
	);
}
`;
