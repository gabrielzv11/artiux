import { Metadata } from 'next';

import { Aside } from '@/artiux/components/aside';
import CodeButton from '@/components/copyCode/codebutton';

export const metadata: Metadata = { title: 'MCP' };

const asideItems = [
	{ id: 'claude-code', label: 'Claude Code' },
	{ id: 'outros', label: 'Outros clientes' },
	{ id: 'uso', label: 'Como usar' },
	{ id: 'ferramentas', label: 'Ferramentas' },
];

const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = `${production ? `https://${production}` : 'http://localhost:3000'}/api/mcp`;

const tools = [
	{ name: 'list_components', description: 'Lista os componentes, com nome e descrição.' },
	{ name: 'get_component', description: 'Entrega um componente completo: passos, dependências, tokens, exemplo, props e código.' },
	{ name: 'get_tokens', description: 'Entrega o tokens.css, com cores, raios, sombra e animações.' },
];

function CopyLine({ code }: { code: string }) {
	return (
		<div className='flex items-center justify-between gap-4 rounded-2xl border-2 border-[#3B341F] bg-[#09090B] px-4 py-3'>
			<code className='min-w-0 text-sm break-words'>{code}</code>
			<CodeButton code={code} className='shrink-0' />
		</div>
	);
}

export default function Mcp() {
	return (
		<div className='flex items-start gap-10'>
			<div className='min-w-0 flex-1'>
				<h1 className='mt-20 text-5xl font-bold'>MCP</h1>
				<p className='text-muted-foreground mt-4 block text-xl'>
					Conecte o ArtIux à sua IA e peça os componentes direto no seu projeto. O servidor é público e só de leitura.
				</p>

				<section id='claude-code' className='my-8 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Claude Code</h2>
					<p className='text-muted-foreground mt-2'>Rode no terminal, na pasta do seu projeto:</p>
					<div className='mt-4'>
						<CopyLine code={`claude mcp add --transport http artiux ${url}`} />
					</div>
				</section>

				<section id='outros' className='my-8 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Outros clientes</h2>
					<p className='text-muted-foreground mt-2'>
						Em clientes que aceitam MCP por HTTP, adicione um servidor com o endereço abaixo. Não precisa de login.
					</p>
					<div className='mt-4'>
						<CopyLine code={url} />
					</div>
				</section>

				<section id='uso' className='my-8 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Como usar</h2>
					<p className='text-muted-foreground mt-2'>Depois de conectar, peça em linguagem natural:</p>
					<ul className='mt-4 list-disc space-y-2 pl-5'>
						<li>“Quais componentes o ArtIux tem para formulários?”</li>
						<li>“Instale o Dialog do ArtIux e use na confirmação de exclusão.”</li>
						<li>“Quais tokens de cor o ArtIux usa para feedback?”</li>
					</ul>
				</section>

				<section id='ferramentas' className='my-8 scroll-mt-24'>
					<h2 className='text-2xl font-bold'>Ferramentas</h2>
					<ul className='mt-4 space-y-3'>
						{tools.map((tool) => (
							<li key={tool.name}>
								<code className='bg-input rounded px-1.5 py-0.5 text-sm'>{tool.name}</code>
								<span className='text-muted-foreground mt-1 block'>{tool.description}</span>
							</li>
						))}
					</ul>
				</section>
			</div>

			<Aside items={asideItems} />
		</div>
	);
}
