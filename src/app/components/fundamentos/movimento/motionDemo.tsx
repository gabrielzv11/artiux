'use client';

import { Button } from '@/artiux/components/button';
import { motion, type Transition, useReducedMotion } from 'motion/react';
import { useState } from 'react';

const presets: { name: string; label: string; usage: string; transition: Transition }[] = [
	{ name: 'Rápido', label: '150ms · easeOut', usage: 'hover, foco, cor', transition: { duration: 0.15, ease: 'easeOut' } },
	{ name: 'Padrão', label: '200ms · easeInOut', usage: 'abrir menus e popovers', transition: { duration: 0.2, ease: 'easeInOut' } },
	{ name: 'Suave', label: '300ms · easeInOut', usage: 'expandir altura, trocar painéis', transition: { duration: 0.3, ease: 'easeInOut' } },
	{
		name: 'Mola',
		label: 'spring · bounce 0.3',
		usage: 'entradas e indicadores que mudam de lugar',
		transition: { type: 'spring', bounce: 0.3, duration: 0.6 },
	},
];

const SLOW = 5;

export function MotionDemo() {
	const [moved, setMoved] = useState(false);
	const [slow, setSlow] = useState(false);
	const reduce = useReducedMotion();

	const transitionFor = (transition: Transition): Transition => {
		if (reduce) return { duration: 0 };
		if (!slow) return transition;
		return { ...transition, duration: (transition.duration ?? 0) * SLOW };
	};

	return (
		<div className='rounded-xl border p-6'>
			<ul className='space-y-6'>
				{presets.map((preset) => (
					<li key={preset.name}>
						<div className='mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm'>
							<span>
								<span className='font-semibold'>{preset.name}</span> <code className='text-muted-foreground text-xs'>{preset.label}</code>
							</span>
							<span className='text-muted-foreground'>{preset.usage}</span>
						</div>
						{/* A trilha interna desconta o tamanho da bolinha: left vai de 0% a 100% e x de 0% a -100%. */}
						<div className='bg-accent relative h-8 rounded-full'>
							<div className='absolute inset-1'>
								<motion.div
									className='bg-primary absolute top-0 size-6 rounded-full'
									initial={false}
									animate={{ left: moved ? '100%' : '0%', x: moved ? '-100%' : '0%' }}
									transition={transitionFor(preset.transition)}
								/>
							</div>
						</div>
					</li>
				))}
			</ul>

			<div className='mt-6 flex flex-wrap items-center gap-4'>
				<Button size='sm' ornament={moved ? 'arrow-left' : 'arrow-right'} onClick={() => setMoved((value) => !value)}>
					{moved ? 'Voltar' : 'Animar'}
				</Button>
				<label className='text-muted-foreground flex cursor-pointer items-center gap-2 text-sm'>
					<input type='checkbox' checked={slow} onChange={(event) => setSlow(event.target.checked)} className='accent-primary' />
					Câmera lenta ({SLOW}×)
				</label>
			</div>

			{reduce && <p className='text-muted-foreground mt-3 text-sm'>Seu sistema pede menos movimento, então a demonstração não anima.</p>}
		</div>
	);
}
