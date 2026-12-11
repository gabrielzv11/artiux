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

export default function Dialog({ closeButton, closeOnOutsideClick = true, open, onClose, children, className, ...props }: DialogProps) {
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

const Title = ({ children, className }: { children: React.ReactNode; className?: string }) => {
	return (
		<DialogPrimitive.Title asChild>
			<h3 className={cn('text-lg leading-none font-semibold tracking-tight', className)}>{children}</h3>
		</DialogPrimitive.Title>
	);
};

const Header = ({ children }: { children: React.ReactNode }) => {
	return (
		<>
			<div className='flex items-center pb-4'>{children}</div>
		</>
	);
};

const Body = ({ children }: { children: React.ReactNode }) => {
	return <div className='block py-2'>{children}</div>;
};

const Footer = ({ children }: { children: React.ReactNode }) => {
	return (
		<>
			<div className='flex items-center justify-end pt-4'>{children}</div>
		</>
	);
};

Dialog.Header = Header;
Dialog.Title = Title;
Dialog.Body = Body;
Dialog.Footer = Footer;
