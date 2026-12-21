import { Aside } from '@/artiux/components/aside';
import { Text, TextComponent, textVariants } from '@/artiux/components/text';
import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Tipografia' };

const asideItems = [
	{ id: 'fontes', label: 'Fontes' },
	{ id: 'escala', label: 'Escala' },
];

const fonts = [
	{ className: 'font-sen', name: 'Sen', role: 'Padrão do corpo da página' },
	{ className: 'font-poppins', name: 'Poppins', role: 'Títulos e destaques' },
	{ className: 'font-libre_baskerville', name: 'Libre Baskerville', role: 'Serifa para contraste editorial' },
	{ className: 'font-sans', name: 'Geist', role: 'Interface neutra' },
	{ className: 'font-mono', name: 'Geist Mono', role: 'Código e valores' },
];

const scale: TextComponent[] = [
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'subtitle-1',
	'subtitle-2',
	'body',
	'description-1',
	'description-2',
	'action',
	'caption',
];

export default function Tipografia() {
	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>Tipografia</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					Cinco famílias carregadas pelo <code>next/font</code> e uma escala de estilos aplicada pelo componente <code>Text</code>.
				</p>

				<section id='fontes' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Fontes</h2>
					<ul className='mt-4 divide-y rounded-xl border'>
						{fonts.map((font) => (
							<li key={font.name} className='flex flex-wrap items-baseline justify-between gap-2 p-4'>
								<span className={`${font.className} text-3xl`}>{font.name}</span>
								<span className='text-muted-foreground text-sm'>
									{font.role} · <code>{font.className}</code>
								</span>
							</li>
						))}
					</ul>
				</section>

				<section id='escala' className='my-10 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Escala</h2>
					<p className='text-muted-foreground mt-2'>
						Use <code>{'<Text typography="h3">'}</code> para aplicar o estilo e a tag certa de uma vez.
					</p>
					<ul className='mt-4 divide-y rounded-xl border'>
						{scale.map((typography) => (
							<li key={typography} className='grid gap-1 p-4 md:grid-cols-[10rem_1fr_auto] md:items-baseline md:gap-4'>
								<code className='text-muted-foreground text-sm'>{typography}</code>
								<Text typography={typography}>Componentes que já nascem combinando</Text>
								<code className='text-muted-foreground text-xs'>{textVariants({ typography })}</code>
							</li>
						))}
					</ul>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}
