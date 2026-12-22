import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import type { PropRow } from '@/components/customize/propsTable';

/**
 * Executa uma página com imports falsos e devolve as props com que ela renderiza `<component>`.
 * Assim o MCP entrega o exemplo e as props que já estão na página, sem uma segunda cópia para manter.
 */
function renderedProps<T>(file: string, component: string): T[] {
	const source = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
	const { outputText } = ts.transpileModule(source, {
		compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
	});

	const found: T[] = [];
	const jsx = (type: { importName?: string }, props: T) => {
		if (type?.importName === component) found.push(props);
		return null;
	};
	// Cada export importado vira uma função identificada pelo nome; chamada como hook, devolve um objeto vazio.
	const stub = (importName: string) => Object.assign(() => ({}), { importName });
	const react = { useState: (initial: unknown) => [typeof initial === 'function' ? initial() : initial, () => {}] };
	const fakeRequire = (spec: string) => {
		if (spec === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
		if (spec === 'react') return react;
		const defaultName = path.posix.basename(spec).replace(/^\w/, (letter) => letter.toUpperCase());
		return new Proxy({}, { get: (_, key) => (key === '__esModule' ? true : stub(key === 'default' ? defaultName : String(key))) });
	};

	const exports: { default?: () => unknown } = {};
	new Function('require', 'exports', outputText)(fakeRequire, exports);
	exports.default?.();
	return found;
}

/** Exemplo de uso (no estado inicial do Customize) e tabela de props da página do componente. */
export function getComponentDocs(slug: string) {
	const [docs] = renderedProps<{ usage: string; props?: PropRow[] }>(`src/app/components/${slug}/page.tsx`, 'CopyPrompt');
	if (!docs) throw new Error(`A página de "${slug}" não renderiza <CopyPrompt>`);
	return docs;
}

/** Descrições dos cards de /components, por slug. */
export function getComponentDescriptions() {
	const cards = renderedProps<{ href: string; description: string }>('src/app/components/page.tsx', 'ComponentCard');
	return new Map(cards.map((card) => [card.href.split('/').pop()!, card.description]));
}
