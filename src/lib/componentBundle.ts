import fs from 'node:fs';
import path from 'node:path';

import { componentsNavItems } from '@/data/components-nav';

import type { ComponentBundle } from './buildPrompt';

interface Entry {
	name?: string;
	/** Arquivos de entrada; o que eles importam é incluído automaticamente. */
	files?: string[];
	/** Pacotes usados só pelo exemplo de uso. */
	packages?: string[];
}

const BUTTON = 'src/artiux/components/button/index.tsx';
const defaultFile = (slug: string) => `src/artiux/components/${slug}/index.tsx`;

// Só as rotas que fogem do padrão `src/artiux/components/<rota>/index.tsx` ou cujo exemplo usa algo além do componente.
const overrides: Record<string, Entry> = {
	'bubble-button': { files: ['src/artiux/components/bubbleButton/bubbleButton.tsx'], packages: ['lucide-react'] },
	buttonGroup: { files: [defaultFile('buttonGroup'), BUTTON] },
	card: { files: [defaultFile('card'), BUTTON] },
	dialog: { files: [defaultFile('dialog'), BUTTON] },
	drawer: { files: [defaultFile('drawer'), BUTTON] },
	dropdownMenu: { files: [defaultFile('dropdownMenu'), BUTTON] },
	'ripple-container': { files: ['src/artiux/components/rippleContainer/rippleContainer.tsx'] },
	select: { packages: ['react-hook-form'] },
	'step-form': { files: ['src/components/stepFormProvider/stepFormProvider.tsx', 'src/components/animatedForm/animatedForm.tsx'] },
	'circle-transition': {
		name: 'Animação de transição circular',
		files: ['src/artiux/components/circleTransition/index.tsx', 'src/components/layout/transitionWrapper/transitionWrapper.tsx'],
		packages: ['next-view-transitions-gabriel-azv'],
	},
	'to-left': {
		name: 'Animação de página à esquerda',
		files: ['src/components/layout/transitionWrapper/pageAnimation.tsx', 'src/components/layout/transitionWrapper/transitionWrapper.tsx'],
		packages: ['next-view-transitions-gabriel-azv'],
	},
};

const names = new Map(componentsNavItems.map((item) => [item.href.split('/').pop()!, item.label]));

export const bundleSlugs = [...new Set([...names.keys(), ...Object.keys(overrides)])];

export const getComponentName = (slug: string) => overrides[slug]?.name ?? names.get(slug) ?? slug;

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');

function resolveImport(spec: string, from: string) {
	const base = spec.startsWith('@/') ? `src/${spec.slice(2)}` : path.posix.join(path.posix.dirname(from), spec);
	const file = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
		.map((suffix) => base + suffix)
		.find((candidate) => fs.statSync(path.join(root, candidate), { throwIfNoEntry: false })?.isFile());
	if (!file) throw new Error(`Import "${spec}" de ${from} não encontrado`);
	return file;
}

const packageName = (spec: string) =>
	spec
		.split('/')
		.slice(0, spec.startsWith('@') ? 2 : 1)
		.join('/');

/** Tokens de src/artiux/styles/tokens.css que o código usa. Na dúvida inclui: um token a mais não quebra nada, um a menos sim. */
function collectStyles(source: string) {
	const tokens = read('src/artiux/styles/tokens.css');
	const globals = read('src/app/globals.css');
	const block = (start: string) => tokens.split(`${start} {`)[1].split('\n}')[0];
	const declarations = (css: string) => [...new Set(css.match(/--[\w-]+:[^;]+;/g))];
	const uses = (name: string) => new RegExp(`(?<!\\w)${name}(?![\\w-])`).test(source);

	const theme = declarations(block('@theme inline')).filter((declaration) => {
		const name = declaration.slice(2, declaration.indexOf(':'));
		if (name.startsWith('font-')) return false;
		if (name.startsWith('radius-')) return true;
		return ['color-background', 'color-foreground', 'color-border', 'color-ring'].includes(name) || uses(name.replace(/^color-/, ''));
	});
	const variables = new Set(theme.flatMap((declaration) => declaration.match(/(?<=var\()--[\w-]+/g) ?? []));
	const rootVariables = declarations(block(':root')).filter((declaration) => variables.has(declaration.split(':')[0]));

	const packages: string[] = [];
	const head: string[] = [];
	if (/animate-(in|out)\b/.test(source)) {
		packages.push('tw-animate-css');
		head.push("@import 'tw-animate-css';");
	}
	if (source.includes('scrollbar-')) {
		packages.push('tailwind-scrollbar');
		head.push("@plugin 'tailwind-scrollbar';");
	}
	if (/\bdark:/.test(source)) head.push('@custom-variant dark (&:is(.dark *));');
	// getColors monta classes em runtime, que o Tailwind não enxerga sem safelist.
	if (source.includes('getColors')) head.push(...(tokens.match(/^@source inline.*$/gm) ?? []), "@source inline('text-white');");

	const rule = (selector: string, lines: string[]) => `${selector} {\n${lines.map((line) => `\t${line}`).join('\n')}\n}`;
	const css = [
		head.join('\n'),
		rule('@theme inline', theme),
		rule(':root', rootVariables),
		'@layer base {\n\t* {\n\t\t@apply border-border outline-ring/50;\n\t}\n}',
		...(source.includes('view-transition') ? (globals.match(/^::view-transition[^{]*\{[^}]*\}/gm) ?? []) : []),
	];

	return { css: css.filter(Boolean).join('\n\n'), packages };
}

export function getComponentBundle(slug: string): ComponentBundle {
	const { files: entries = [defaultFile(slug)], packages: extraPackages = [] } = overrides[slug] ?? {};

	const files = new Map<string, string>();
	const packages = new Set(extraPackages);
	const visit = (file: string) => {
		if (files.has(file)) return;
		const code = read(file);
		files.set(file, code);
		for (const [, spec] of code.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
			if (spec.startsWith('.') || spec.startsWith('@/')) visit(resolveImport(spec, file));
			else packages.add(packageName(spec));
		}
	};
	entries.forEach(visit);

	const styles = collectStyles([...files.values()].join('\n'));
	styles.packages.forEach((pkg) => packages.add(pkg));

	const { dependencies, devDependencies } = JSON.parse(read('package.json')) as Record<string, Record<string, string>>;
	const versions: Record<string, string> = { ...devDependencies, ...dependencies };
	const withVersion = (pkg: string) => {
		if (!versions[pkg]) throw new Error(`Pacote "${pkg}" não está no package.json`);
		return `${pkg}@${versions[pkg]}`;
	};

	const installable = [...packages].filter((pkg) => !['react', 'react-dom', 'next'].includes(pkg)).sort();
	const typings = installable.map((pkg) => `@types/${pkg.replace(/^@/, '').replace('/', '__')}`).filter((pkg) => versions[pkg]);

	return {
		name: getComponentName(slug),
		files: [...files].map(([file, code]) => ({ path: file, code: code.trim() })),
		dependencies: installable.map(withVersion),
		devDependencies: typings.map(withVersion),
		usesNext: packages.has('next'),
		usesViewTransitions: packages.has('next-view-transitions-gabriel-azv'),
		css: styles.css,
	};
}
