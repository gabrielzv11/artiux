'use client';

import { Aside } from '@/artiux/components/aside';
import { Button } from '@/artiux/components/button';
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from '@/artiux/components/dialog';
import CopyCode from '@/components/copyCode/copyCode';
import { CopyPrompt } from '@/components/copyPrompt/copyPrompt';
import { ControlSwitch, Customize } from '@/components/customize/customize';
import { PropsTable } from '@/components/customize/propsTable';
import PreviewCode from '@/components/previewCode/previewCode';
import { useState } from 'react';

const asideItems = [
	{ id: 'preview', label: 'Prévia' },
	{ id: 'props', label: 'Props' },
	{ id: 'code', label: 'Instalação' },
];

export default function DialogComponent() {
	const [open, setOpen] = useState(false);
	const [closeButton, setCloseButton] = useState(false);
	const [closeOnOutsideClick, setCloseOnOutsideClick] = useState(true);

	const props = [closeButton ? 'closeButton' : null, closeOnOutsideClick ? null : 'closeOnOutsideClick={false}'].filter(Boolean).join(' ');

	const codePreview = `
import { Button } from '@/artiux/components/button';
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from '@/artiux/components/dialog';
import { useState } from 'react';

const [open, setOpen] = useState(false);

<Button className='w-max' onClick={() => setOpen(true)}>
	Mostrar Dialog
</Button>
<Dialog open={open} onClose={() => setOpen(false)}${props ? ` ${props}` : ''}>
	<DialogHeader>
		<DialogTitle>Titulo</DialogTitle>
	</DialogHeader>
	<DialogBody>
		<p>Corpo do Dialog</p>
	</DialogBody>
	<DialogFooter>
		<Button onClick={() => setOpen(false)}>Fechar</Button>
	</DialogFooter>
</Dialog>
					`;

	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<div>
					<h1 className='mt-20 text-5xl font-bold'>Dialog</h1>
					<p className='text-muted-foreground mt-4 block text-xl'>Um Dialog com animação de expansão</p>
					<CopyPrompt usage={codePreview} props={propRows} />
				</div>

				<section id='preview' className='my-8 scroll-mt-24'>
					<PreviewCode code={codePreview}>
						<Button className='w-max' onClick={() => setOpen(true)}>
							Mostrar Dialog
						</Button>
						<Dialog open={open} onClose={() => setOpen(false)} closeButton={closeButton} closeOnOutsideClick={closeOnOutsideClick}>
							<DialogHeader>
								<DialogTitle>Titulo</DialogTitle>
							</DialogHeader>
							<DialogBody>
								<p>Corpo do Dialog</p>
							</DialogBody>
							<DialogFooter>
								<Button onClick={() => setOpen(false)}>Fechar</Button>
							</DialogFooter>
						</Dialog>
					</PreviewCode>
				</section>

				<section id='customize' className='my-8 scroll-mt-24'>
					<Customize>
						<ControlSwitch label='Aberto' checked={open} onChange={setOpen} />
						<ControlSwitch label='Botão fechar' checked={closeButton} onChange={setCloseButton} />
						<ControlSwitch label='Fechar ao clicar fora' checked={closeOnOutsideClick} onChange={setCloseOnOutsideClick} />
					</Customize>
				</section>

				<section id='props' className='my-8 scroll-mt-24'>
					<PropsTable rows={propRows} />
				</section>

				<section id='code' className='my-8 scroll-mt-24'>
					<h3 className='text-2xl font-bold'>Instalação:</h3>
					<div className='mt-4 place-content-start'>
						<CopyCode installs='yarn add motion lucide-react radix-ui' code={dialogCode} fileName='artiux/components/dialog/index.tsx' />
					</div>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}

const propRows = [
	{ property: 'open', type: 'boolean', description: 'Controla se o dialog está visível.' },
	{ property: 'onClose', type: '() => void', description: 'Chamado ao clicar fora do dialog, apertar Esc ou usar o botão de fechar.' },
	{ property: 'closeButton', type: 'boolean', default: 'false', description: 'Exibe um botão de fechar no canto superior direito.' },
	{ property: 'closeOnOutsideClick', type: 'boolean', default: 'true', description: 'Se false, clicar fora não fecha o dialog.' },
	{
		property: 'className',
		type: 'string',
		description: 'Classes do painel, mescladas às padrão. As demais props de div também vão para ele.',
	},
	{ property: 'DialogHeader', type: 'React.HTMLAttributes<HTMLDivElement>', description: 'Container do cabeçalho do dialog.' },
	{ property: 'DialogTitle', type: 'React.HTMLAttributes<HTMLHeadingElement>', description: 'Título do dialog.' },
	{ property: 'DialogBody', type: 'React.HTMLAttributes<HTMLDivElement>', description: 'Container do corpo/conteúdo do dialog.' },
	{ property: 'DialogFooter', type: 'React.HTMLAttributes<HTMLDivElement>', description: 'Container do rodapé, geralmente com ações.' },
];

const dialogCode = `
'use client';

import { useLayoutEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';

interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
	open: boolean;
	onClose: () => void;
	closeButton?: boolean;
	closeOnOutsideClick?: boolean;
}

export function Dialog({ closeButton, closeOnOutsideClick = true, open, onClose, children, className, ...props }: DialogProps) {
	const previousFocus = useRef<Element | null>(null);

	// Sem DialogPrimitive.Trigger, o Radix não sabe para onde devolver o foco ao fechar.
	useLayoutEffect(() => {
		if (open) previousFocus.current = document.activeElement;
	}, [open]);

	return (
		<DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
			<AnimatePresence>
				{/* forceMount: quem desmonta é o AnimatePresence, depois da animação de saída. */}
				{open && (
					<DialogPrimitive.Portal forceMount>
						<DialogPrimitive.Overlay asChild forceMount>
							<motion.div
								className='fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[4px] transition-all'
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.2 }}
							>
								<DialogPrimitive.Content
									asChild
									forceMount
									aria-describedby={undefined}
									onPointerDownOutside={(event) => !closeOnOutsideClick && event.preventDefault()}
									onCloseAutoFocus={(event) => {
										event.preventDefault();
										if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus();
									}}
									{...props}
								>
									<motion.div
										className={cn(
											'bg-card text-card-foreground border-border relative w-full max-w-lg rounded-lg border p-4 shadow-2xl outline-none',
											className
										)}
										initial={{ opacity: 0.3, scaleX: 0.9, scaleY: 0.2 }}
										viewport={{ once: true }}
										animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
										exit={{ opacity: 0.3, scaleX: 0.9, scaleY: 0.5 }}
										transition={{
											type: 'spring',
											bounce: 0.4,
											duration: 0.5,
										}}
									>
										{closeButton && (
											<DialogPrimitive.Close
												aria-label='Fechar'
												className='text-foreground absolute top-4 right-4 cursor-pointer rounded-full p-1 transition-colors'
											>
												<X size={16} />
											</DialogPrimitive.Close>
										)}

										{children}
									</motion.div>
								</DialogPrimitive.Content>
							</motion.div>
						</DialogPrimitive.Overlay>
					</DialogPrimitive.Portal>
				)}
			</AnimatePresence>
		</DialogPrimitive.Root>
	);
}

export function DialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
	return (
		<DialogPrimitive.Title asChild>
			<h3 className={cn('text-lg leading-none font-semibold tracking-tight', className)}>{children}</h3>
		</DialogPrimitive.Title>
	);
}

export function DialogHeader({ children }: { children: React.ReactNode }) {
	return (
		<>
			<div className='flex items-center pb-4'>{children}</div>
		</>
	);
}

export function DialogBody({ children }: { children: React.ReactNode }) {
	return <div className='block py-2'>{children}</div>;
}

export function DialogFooter({ children }: { children: React.ReactNode }) {
	return (
		<>
			<div className='flex items-center justify-end pt-4'>{children}</div>
		</>
	);
}
`;
