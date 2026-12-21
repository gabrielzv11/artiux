import { Link } from '@/components/link';
import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Fundamentos' };

const foundations = [
	{ href: '/components/fundamentos/cor', label: 'Cor', description: 'Superfícies, ações, feedback e bordas.' },
	{ href: '/components/fundamentos/tipografia', label: 'Tipografia', description: 'Fontes e a escala do componente Text.' },
	{ href: '/components/fundamentos/espaco-e-raio', label: 'Espaço e raio', description: 'Escala de espaçamento, raios e sombra.' },
	{ href: '/components/fundamentos/movimento', label: 'Movimento', description: 'Durações, curvas e redução de movimento.' },
	{ href: '/components/fundamentos/icones', label: 'Ícones', description: 'Biblioteca, tamanhos e acessibilidade.' },
];

export default function Fundamentos() {
	return (
		<div>
			<h1 className='mt-20 text-5xl font-bold'>Fundamentos</h1>
			<p className='text-muted-foreground mt-4 block text-xl'>
				As decisões que todos os componentes compartilham. Elas vivem em um único arquivo de tokens.
			</p>

			<ul className='mt-10 grid gap-4 sm:grid-cols-2'>
				{foundations.map((item) => (
					<li key={item.href} className='bg-card rounded-xl border p-5'>
						<Link href={item.href} variant='text' className='text-lg'>
							{item.label}
						</Link>
						<p className='text-muted-foreground mt-1 text-sm'>{item.description}</p>
					</li>
				))}
			</ul>
		</div>
	);
}
