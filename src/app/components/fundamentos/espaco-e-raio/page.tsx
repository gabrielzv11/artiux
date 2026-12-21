import { Aside } from '@/artiux/components/aside';
import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Espaço e raio' };

const asideItems = [
	{ id: 'espaco', label: 'Espaço' },
	{ id: 'raio', label: 'Raio' },
	{ id: 'sombra', label: 'Sombra' },
];

// Escala padrão do Tailwind v4: cada passo vale 0.25rem (--spacing).
const spacing = [
	{ step: 1, className: 'w-1' },
	{ step: 2, className: 'w-2' },
	{ step: 3, className: 'w-3' },
	{ step: 4, className: 'w-4' },
	{ step: 6, className: 'w-6' },
	{ step: 8, className: 'w-8' },
	{ step: 10, className: 'w-10' },
	{ step: 12, className: 'w-12' },
	{ step: 16, className: 'w-16' },
	{ step: 20, className: 'w-20' },
];

const radii = [
	{ className: 'rounded-sm', value: 'calc(var(--radius) - 4px)' },
	{ className: 'rounded-md', value: 'calc(var(--radius) - 2px)' },
	{ className: 'rounded-lg', value: 'var(--radius)' },
	{ className: 'rounded-xl', value: 'calc(var(--radius) + 4px)' },
	{ className: 'rounded-full', value: 'pílulas e avatares' },
];

export default function EspacoERaio() {
	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>Espaço e raio</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					O espaçamento segue a escala do Tailwind. Os raios derivam de um único token, <code>--radius</code>.
				</p>

				<section id='espaco' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Espaço</h2>
					<p className='text-muted-foreground mt-2'>
						Cada passo vale <code>0.25rem</code> (4px). Vale para <code>p-</code>, <code>m-</code>, <code>gap-</code>, <code>w-</code> e
						afins.
					</p>
					<ul className='mt-4 space-y-3'>
						{spacing.map(({ step, className }) => (
							<li key={step} className='grid grid-cols-[3rem_4rem_1fr] items-center gap-4'>
								<code className='text-sm'>{step}</code>
								<span className='text-muted-foreground text-xs'>{step * 4}px</span>
								<div className={`${className} bg-primary h-4 rounded-sm`} />
							</li>
						))}
					</ul>
				</section>

				<section id='raio' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Raio</h2>
					<p className='text-muted-foreground mt-2'>
						<code>--radius</code> vale <code>0.625rem</code> (10px). Mude esse valor e todos os raios acompanham.
					</p>
					<ul className='mt-4 grid grid-cols-2 gap-4 md:grid-cols-5'>
						{radii.map(({ className, value }) => (
							<li key={className} className='flex flex-col items-center gap-2 text-center'>
								<div className={`${className} bg-card size-20 border-2`} />
								<code className='text-sm'>{className}</code>
								<span className='text-muted-foreground text-xs'>{value}</span>
							</li>
						))}
					</ul>
				</section>

				<section id='sombra' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Sombra</h2>
					<p className='text-muted-foreground mt-2'>
						<code>shadow-retro</code>: 4px 4px sem desfoque, na cor do fundo. Aparece sobre superfícies claras.
					</p>
					<div className='bg-secondary mt-4 inline-flex rounded-xl p-8'>
						<div className='bg-card shadow-retro size-20 rounded-lg border' />
					</div>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}
