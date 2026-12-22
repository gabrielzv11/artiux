import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';

import { buildPrompt } from '@/lib/buildPrompt';
import { bundleSlugs, getComponentBundle, getComponentName } from '@/lib/componentBundle';
import { getComponentDescriptions, getComponentDocs } from '@/lib/componentDocs';
import { readTokens } from '@/lib/tokens';

const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] });
const annotations = { readOnlyHint: true, openWorldHint: false };

const handler = createMcpHandler(
	(server) => {
		server.registerTool(
			'list_components',
			{
				title: 'Listar componentes',
				description: 'Lista os componentes React do ArtIux, com o slug usado em get_component, o nome e a descrição.',
				inputSchema: z.object({}),
				annotations,
			},
			async () => {
				const descriptions = getComponentDescriptions();
				return text(
					bundleSlugs.map((slug) => `- ${slug}: ${[getComponentName(slug), descriptions.get(slug)].filter(Boolean).join('. ')}`).join('\n')
				);
			}
		);

		server.registerTool(
			'get_component',
			{
				title: 'Buscar componente',
				description:
					'Devolve tudo o que é preciso para instalar um componente do ArtIux no projeto: passos, dependências, tokens, exemplo de uso, props e código-fonte.',
				inputSchema: z.object({ slug: z.enum(bundleSlugs).describe('Slug do componente, como aparece em list_components') }),
				annotations,
			},
			async ({ slug }) => {
				const { usage, props } = getComponentDocs(slug);
				return text(buildPrompt(getComponentBundle(slug), usage, props));
			}
		);

		server.registerTool(
			'get_tokens',
			{
				title: 'Consultar tokens',
				description: 'Devolve o tokens.css do ArtIux, com todas as cores, raios, sombra e animações do Design System.',
				inputSchema: z.object({}),
				annotations,
			},
			async () => text(readTokens())
		);
	},
	{
		// Nada muda entre deploys: recusa streams longos, que só gastariam a cota da função.
		maxSubscriptions: 0,
		serverInfo: { name: 'artiux', version: '1.0.0' },
		instructions:
			'Design System ArtIux, para React 19 + Tailwind CSS v4. Use list_components para achar o componente e get_component para instalá-lo no projeto do usuário.',
	}
);

export { handler as GET, handler as POST };
