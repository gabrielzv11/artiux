import { Aside } from '@/artiux/components/aside';
import { rootColors } from '@/lib/tokens';
import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cor' };

const groups = [
	{ id: 'superficies', label: 'Superfícies', test: (name: string) => /^(background|foreground|card|popover)/.test(name) },
	{ id: 'acoes', label: 'Ações', test: (name: string) => /^(primary|secondary|accent|muted)/.test(name) },
	{ id: 'feedback', label: 'Feedback', test: (name: string) => /^(destructive|success|warning|info)/.test(name) },
	{ id: 'linhas', label: 'Bordas e foco', test: (name: string) => /^(border|input|ring)$/.test(name) },
	{ id: 'graficos', label: 'Gráficos', test: (name: string) => name.startsWith('chart-') },
	{ id: 'sidebar', label: 'Sidebar', test: (name: string) => name.startsWith('sidebar') },
];

export default function Cor() {
	const colors = rootColors();

	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>Cor</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					Cores em OKLCH, nomeadas pelo papel e não pelo tom. Cada uma vira utilitário do Tailwind: <code>bg-primary</code>,{' '}
					<code>text-muted-foreground</code>, <code>border-border</code>.
				</p>
				<p className='text-muted-foreground mt-2 text-sm'>
					Pares <code>*-foreground</code> são a cor do texto sobre a cor de mesmo nome. Hoje só existe o tema escuro.
				</p>

				{groups.map((group) => (
					<section key={group.id} id={group.id} className='my-10 scroll-mt-24'>
						<h2 className='text-2xl font-bold'>{group.label}</h2>
						<ul className='mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4'>
							{colors
								.filter((color) => group.test(color.name))
								.map((color) => (
									<li key={color.name} className='overflow-hidden rounded-xl border'>
										<div className='h-20' style={{ backgroundColor: `var(--${color.name})` }} />
										<div className='p-3'>
											<p className='font-mono text-sm'>{color.name}</p>
											<p className='text-muted-foreground mt-1 font-mono text-xs break-all'>{color.value}</p>
										</div>
									</li>
								))}
						</ul>
					</section>
				))}
			</div>

			<Aside items={groups.map(({ id, label }) => ({ id, label }))} />
		</div>
	);
}
