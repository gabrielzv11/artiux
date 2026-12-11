'use client';

import { useState } from 'react';

import CopyCode from '@/components/copyCode/copyCode';
import { CopyPrompt } from '@/components/copyPrompt/copyPrompt';
import { ControlDropdown, Customize } from '@/components/customize/customize';
import { PropsTable } from '@/components/customize/propsTable';
import PreviewCode from '@/components/previewCode/previewCode';
import { cn } from '@/lib/utils';

import { Aside } from '@/artiux/components/aside';
import { CircularProgress } from '@/artiux/components/circularProgress';

const asideItems = [
	{ id: 'preview', label: 'Prévia' },
	{ id: 'props', label: 'Props' },
	{ id: 'code', label: 'Instalação' },
];

const sizes = ['size-8', 'size-12', 'size-16', 'size-24'] as const;
const colors = ['currentColor', 'text-primary', 'text-destructive', 'text-success', 'text-warning'] as const;

export default function CircularProgressComponent() {
	const [size, setSize] = useState<(typeof sizes)[number]>('size-8');
	const [color, setColor] = useState<(typeof colors)[number]>('currentColor');

	const props = [size !== 'size-8' ? size : null, color !== 'currentColor' ? color : null].filter(Boolean).join(' ');

	const previewCode = `
import { CircularProgress } from '@/artiux/components/circularProgress';

<CircularProgress${props ? ` className='${props}'` : ''} />
`;

	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<div>
					<h1 className='mt-20 text-5xl font-bold'>Circular Progress</h1>
					<p className='text-muted-foreground mt-4 block text-xl'>Um indicador de carregamento circular animado</p>
					<CopyPrompt usage={previewCode} props={propRows} />
				</div>

				<section id='preview' className='my-8 scroll-mt-24'>
					<PreviewCode code={previewCode}>
						<div className='flex flex-wrap items-center justify-center gap-8'>
							<CircularProgress className={cn(size, color)} />
							<CircularProgress className='text-primary size-12' />
							<CircularProgress className='text-destructive size-16' />
						</div>
					</PreviewCode>
				</section>

				<section id='customize' className='my-8 scroll-mt-24'>
					<Customize>
						<ControlDropdown label='Tamanho' value={size} options={sizes} onChange={setSize} />
						<ControlDropdown label='Cor' value={color} options={colors} onChange={setColor} />
					</Customize>
				</section>

				<section id='props' className='my-8 scroll-mt-24'>
					<PropsTable rows={propRows} />
				</section>

				<section id='code' className='my-8 scroll-mt-24'>
					<h3 className='text-2xl font-bold'>Instalação:</h3>
					<div className='mt-4 place-content-start'>
						<CopyCode installs='' code={componentCode} fileName='artiux/components/circularProgress/index.tsx' />
					</div>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}

const propRows = [
	{
		property: 'className',
		type: 'string',
		default: "'animate-spinner-rotate size-8'",
		description: 'Classes utilitárias para controlar tamanho e cor (via currentColor) do indicador.',
	},
	{
		property: '...props',
		type: 'React.SVGProps<SVGSVGElement>',
		description: 'Demais atributos SVG nativos são repassados ao elemento raiz.',
	},
];

const componentCode = `
import { cn } from '@/lib/utils';

interface Props extends React.SVGProps<SVGSVGElement> {}

const CircularProgress = ({ ...props }: Props) => {
	return (
		<svg {...props} viewBox='0 0 50 50' className={cn('animate-spinner-rotate size-8', props.className)}>
			<circle
				cx='25'
				cy='25'
				r='20'
				fill='none'
				stroke='currentColor'
				strokeWidth='4'
				strokeLinecap='round'
				className='animate-spinner-dash'
			/>
		</svg>
	);
};

export { CircularProgress };
`;
