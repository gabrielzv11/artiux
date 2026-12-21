import { Aside } from '@/artiux/components/aside';
import CopyCode from '@/components/copyCode/copyCode';
import { Metadata } from 'next';
import { MotionDemo } from './motionDemo';

export const metadata: Metadata = { title: 'Movimento' };

const asideItems = [
	{ id: 'escala', label: 'Escala' },
	{ id: 'principios', label: 'Princípios' },
	{ id: 'reducao', label: 'Menos movimento' },
];

export default function Movimento() {
	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>Movimento</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					A animação explica o que mudou na tela. Os componentes usam <code>motion/react</code> e as transições do Tailwind.
				</p>

				<section id='escala' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Escala</h2>
					<p className='text-muted-foreground mt-2 mb-4'>
						Quatro ritmos cobrem quase tudo o que os componentes fazem hoje. No Tailwind, use <code>duration-150</code>,{' '}
						<code>duration-200</code> e <code>duration-300</code>.
					</p>
					<MotionDemo />
				</section>

				<section id='principios' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Princípios</h2>
					<ul className='text-muted-foreground mt-4 list-disc space-y-2 pl-5'>
						<li>Resposta a um gesto (hover, clique, foco) fica abaixo de 200ms.</li>
						<li>Quanto maior a área que se move, mais longa a duração, até 300ms.</li>
						<li>Use mola quando o elemento muda de lugar ou entra na tela; use curva quando só muda de forma ou cor.</li>
						<li>
							Anime <code>transform</code> e <code>opacity</code>. Altura só quando o conteúdo precisa empurrar o resto.
						</li>
					</ul>
				</section>

				<section id='reducao' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Menos movimento</h2>
					<p className='text-muted-foreground mt-2 mb-4'>
						Quem ativa “reduzir movimento” no sistema deve ver a mudança sem o deslocamento. Hoje só o Dropdown Menu respeita essa
						preferência; os demais componentes vão seguir o mesmo caminho.
					</p>
					<CopyCode installs='pnpm add motion' code={reducedMotionCode} fileName='exemplo.tsx' />
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}

const reducedMotionCode = `import { motion, useReducedMotion } from 'motion/react';

export function Painel({ open }: { open: boolean }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      animate={{ opacity: open ? 1 : 0, y: open ? 0 : 8 }}
      transition={reduce ? { duration: 0 } : { duration: 0.2, ease: 'easeInOut' }}
    />
  );
}

// No Tailwind: motion-reduce:transition-none
`;
