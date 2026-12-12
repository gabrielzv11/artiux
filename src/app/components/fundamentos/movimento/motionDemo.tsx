'use client';

import { Button } from '@/artiux/components/button';
import { motion, type Transition, useReducedMotion } from 'motion/react';
import { useState } from 'react';

const presets: { name: string; usage: string; transition: Transition }[] = [
	{ name: 'Rápido', usage: 'hover, foco, cor', transition: { duration: 0.15, ease: 'easeOut' } },
	{ name: 'Padrão', usage: 'abrir menus e popovers', transition: { duration: 0.2, ease: 'easeInOut' } },
	{ name: 'Suave', usage: 'expandir altura, trocar painéis', transition: { duration: 0.3, ease: 'easeInOut' } },
	{ name: 'Mola', usage: 'entradas e indicadores que mudam de lugar', transition: { type: 'spring', bounce: 0.3, duration: 0.6 } },
];

export function MotionDemo() {
	const [moved, setMoved] = useState(false);
	const reduce = useReducedMotion();

	return (
		<div className='rounded-xl border p-6'>
			<ul className='space-y-5'>
				{presets.map((preset) => (
					<li key={preset.name}>
						<div className='mb-2 flex flex-wrap justify-between gap-2 text-sm'>
							<span className='font-semibold'>{preset.name}</span>
							<span className='text-muted-foreground'>{preset.usage}</span>
						</div>
						<div className='bg-accent relative h-8 rounded-full'>
							<motion.div
								className='bg-primary absolute top-1 left-1 size-6 rounded-full'
								animate={{ left: moved ? 'calc(100% - 1.75rem)' : '0.25rem' }}
								transition={reduce ? { duration: 0 } : preset.transition}
							/>
						</div>
					</li>
				))}
			</ul>
			<Button className='mt-6' onClick={() => setMoved((value) => !value)}>
				Animar
			</Button>
			{reduce && <p className='text-muted-foreground mt-3 text-sm'>Seu sistema pede menos movimento, então a demonstração não anima.</p>}
		</div>
	);
}
