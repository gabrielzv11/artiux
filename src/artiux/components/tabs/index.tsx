'use client';

import { Text, textVariants } from '@/artiux/components/text';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { useState } from 'react';

export type Tab = {
	title: string;
	value: string;
	content?: string | React.ReactNode | any;
};

export interface TabsProps {
	tabs: Tab[];
	containerClassName?: string;
	activeTabClassName?: string;
	tabClassName?: string;
	contentClassName?: string;
	onTabChange?: (tab: Tab) => void;
	defaultValue?: string;
}

/**
 * @description Já está responsivo para mobile
 */

export function Tabs({
	tabs,
	containerClassName,
	activeTabClassName,
	tabClassName,
	contentClassName,
	onTabChange,
	defaultValue,
}: TabsProps) {
	const initialTab = defaultValue ? tabs.find((tab) => tab.value === defaultValue) || tabs[0] : tabs[0];
	const [active, setActive] = useState<Tab>(initialTab);

	const selectTab = (tab: Tab) => {
		setActive(tab);
		onTabChange?.(tab);
	};

	const [hovering, setHovering] = useState(false);

	return (
		<>
			<div
				className={cn(
					'relative flex w-full max-w-full flex-nowrap items-center justify-start',
					'overflow-x-auto overflow-y-hidden',
					'scrollbar-none',
					'touch-pan-x overscroll-x-contain',
					'will-change-transform',
					textVariants({ typography: 'action' }),
					containerClassName
				)}
			>
				{tabs.map((tab) => (
					<button
						key={tab.title}
						onClick={() => selectTab(tab)}
						className={cn('relative shrink-0 rounded-xl px-4 py-2 outline-none', tabClassName)}
						onMouseEnter={() => setHovering(true)}
						onMouseLeave={() => setHovering(false)}
						style={{
							transformStyle: 'preserve-3d',
						}}
					>
						{active.value === tab.value && (
							<motion.div
								layoutId='clickedbutton'
								transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
								className={cn('bg-primary/15 absolute inset-0 rounded-xl', activeTabClassName)}
							/>
						)}

						<Text typography={active.value === tab.value ? 'action' : 'caption'} className={cn('text-primary relative block')}>
							{tab.title}
						</Text>
					</button>
				))}
			</div>
			<FadeInDiv active={active} key={active.value} hovering={hovering} className={cn('', contentClassName)} />
		</>
	);
}

export const FadeInDiv = ({ active, className }: { className?: string; key?: string; active: Tab; hovering?: boolean }) => {
	return <div className={cn('relative h-full w-full', className)}>{active.content}</div>;
};
