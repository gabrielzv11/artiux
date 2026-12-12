import { Aside } from '@/artiux/components/aside';
import { Icon, iconSizes } from '@/artiux/components/icons';
import { Link } from '@/components/link';
import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Ícones' };

const asideItems = [
	{ id: 'tamanhos', label: 'Tamanhos' },
	{ id: 'uso', label: 'Uso' },
];

export default function Icones() {
	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>Ícones</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					Os ícones vêm do Lucide, traço de 2px e cantos arredondados, e são chamados por nome pelo componente{' '}
					<Link href='/components/icons' variant='hover'>
						Icon
					</Link>
					.
				</p>

				<section id='tamanhos' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Tamanhos</h2>
					<ul className='mt-4 flex flex-wrap items-end gap-8'>
						{(Object.entries(iconSizes) as [keyof typeof iconSizes, number][]).map(([size, px]) => (
							<li key={size} className='flex flex-col items-center gap-2'>
								<Icon icon='sparkles' size={size} aria-hidden />
								<code className='text-sm'>{size}</code>
								<span className='text-muted-foreground text-xs'>{px}px</span>
							</li>
						))}
					</ul>
				</section>

				<section id='uso' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Uso</h2>
					<ul className='text-muted-foreground mt-4 list-disc space-y-2 pl-5'>
						<li>
							Ao lado de texto, use <code>sm</code> com texto pequeno e <code>md</code> com texto do corpo.
						</li>
						<li>O ícone herda a cor do texto. Pinte o texto, não o ícone.</li>
						<li>
							Ícone decorativo leva <code>aria-hidden</code>. Botão só com ícone precisa de <code>aria-label</code>.
						</li>
						<li>Um ícone por conceito em todo o produto: se “excluir” é lixeira, é lixeira em todo lugar.</li>
					</ul>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}
