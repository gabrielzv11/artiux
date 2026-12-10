import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
	Drawer,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	type DrawerProps,
} from '.';

function setup(props: Partial<DrawerProps> = {}, triggerProps: React.ComponentProps<typeof DrawerTrigger> = { children: 'Abrir' }) {
	return render(
		<Drawer {...(props as DrawerProps)}>
			<DrawerTrigger {...triggerProps} />
			<DrawerContent className='extra'>
				<DrawerHeader>
					<DrawerTitle>Título</DrawerTitle>
					<DrawerDescription>Descrição</DrawerDescription>
				</DrawerHeader>
				<DrawerBody>Corpo</DrawerBody>
				<DrawerFooter>
					<DrawerClose>Fechar</DrawerClose>
				</DrawerFooter>
			</DrawerContent>
		</Drawer>
	);
}

describe('Drawer', () => {
	it('abre pelo trigger com nome e descrição acessíveis', async () => {
		const onOpenChange = vi.fn();
		setup({ onOpenChange });
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: 'Abrir' }));
		const dialog = await screen.findByRole('dialog', { name: 'Título' });
		expect(dialog).toHaveAccessibleDescription('Descrição');
		expect(dialog).toHaveTextContent('Corpo');
		expect(onOpenChange).toHaveBeenCalledWith(true);
	});

	it('DrawerClose fecha', () => {
		const onOpenChange = vi.fn();
		setup({ defaultOpen: true, onOpenChange });
		fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it('trigger asChild usa o elemento filho', () => {
		setup({}, { asChild: true, children: <a href='#x'>Abrir</a> });
		expect(screen.getByText('Abrir').tagName).toBe('A');
		expect(screen.getByText('Abrir')).toHaveAttribute('data-slot', 'drawer-trigger');
	});

	it.each([
		[undefined, true],
		[false, false],
	])('handle=%s', (handle, visible) => {
		setup({ open: true, handle });
		expect(!!screen.getByRole('dialog').querySelector('[data-vaul-handle]')).toBe(visible);
	});

	it('fullScreen ocupa a tela toda', () => {
		setup({ open: true, fullScreen: true });
		expect(screen.getByRole('dialog')).toHaveClass('h-screen', 'extra');
	});
});
