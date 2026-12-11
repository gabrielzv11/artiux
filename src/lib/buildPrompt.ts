import type { PropRow } from '@/components/customize/propsTable';

export interface ComponentBundle {
	name: string;
	/** O primeiro arquivo é o do componente; os demais são dependências internas. */
	files: { path: string; code: string }[];
	dependencies: string[];
	devDependencies: string[];
	usesNext: boolean;
	usesViewTransitions: boolean;
	css: string;
}

// Quatro crases: o código pode conter três.
const fence = (language: string, code: string) => `\`\`\`\`${language}\n${code.trim()}\n\`\`\`\``;

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

const install = (flag: string, packages: string[]) => `npm install${flag} ${packages.map((pkg) => `"${pkg}"`).join(' ')}`;

export function buildPrompt(bundle: ComponentBundle, usage: string, props: PropRow[] = []) {
	const { name, files, dependencies, devDependencies, usesNext, usesViewTransitions, css } = bundle;

	const commands = [dependencies.length && install('', dependencies), devDependencies.length && install(' -D', devDependencies)].filter(
		Boolean
	);

	const steps = [
		'Verifique se o projeto usa React 19, TypeScript e Tailwind CSS v4. Se algo faltar, configure ou adapte o código antes de continuar.',
		commands.length && 'Instale as dependências com o gerenciador de pacotes do projeto, pulando as que já existem.',
		'Adicione os tokens ao CSS global (o arquivo com `@import "tailwindcss"`). Se um token já existir, mantenha o valor do projeto e adicione só os que faltam. Os valores abaixo são de um tema escuro: se o projeto for claro, ajuste-os. `@import` fica no topo do arquivo.',
		'Crie os arquivos de "Código-fonte" nos caminhos indicados. O alias `@/` aponta para `src/`: se o projeto usar outro, ajuste caminhos e imports. Se um arquivo já existir, reaproveite-o e acrescente só o que faltar, sem sobrescrever.',
		usesNext && 'O código usa módulos do Next.js (`next/*`). Em outro framework, troque pelos equivalentes.',
		usesViewTransitions &&
			'Envolva o `<html>` do layout raiz com `<ViewTransitions>`, de `next-view-transitions-gabriel-azv`: as transições de página dependem dele.',
		'Use o componente a partir do exemplo e ajuste as props ao caso de uso.',
		'Rode o typecheck do projeto e corrija o que aparecer.',
	].filter(Boolean);

	const sections = [
		`# Instale o componente ${name} do ArtIux`,
		'Integre este componente React a um projeto existente. Tudo o que ele precisa está aqui: dependências, tokens de design, utilitários e código-fonte. Não mude a aparência nem o comportamento do componente.',
		`- **Componente:** ${name}\n- **Variante:** TypeScript + Tailwind CSS v4\n- **Arquivo principal:** \`${files[0].path}\``,
		`## Passos\n\n${steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}`,
		commands.length && `## Dependências\n\n${fence('bash', commands.join('\n'))}`,
		`## Tokens\n\n${fence('css', css)}`,
		`## Exemplo de uso\n\n${fence('tsx', usage)}`,
		props.length &&
			`## Props\n\n| Prop | Tipo | Padrão | Descrição |\n| --- | --- | --- | --- |\n${props
				.map((row) => `| ${[row.property, row.type, row.default ?? '-', row.description].map(cell).join(' | ')} |`)
				.join('\n')}`,
		`## Código-fonte\n\n${files.map((file) => `### \`${file.path}\`\n\n${fence(file.path.split('.').pop()!, file.code)}`).join('\n\n')}`,
	];

	return `${sections.filter(Boolean).join('\n\n')}\n`;
}
