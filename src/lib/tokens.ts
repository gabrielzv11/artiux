import fs from 'node:fs';
import path from 'node:path';

/** Conteúdo de src/artiux/styles/tokens.css: a única fonte dos tokens, lida no build. */
export function readTokens() {
	return fs.readFileSync(path.join(process.cwd(), 'src/artiux/styles/tokens.css'), 'utf8').replace(/\r\n/g, '\n');
}

/** Variáveis de cor declaradas no `:root` dos tokens, na ordem do arquivo. */
export function rootColors() {
	const root = readTokens().split(':root {')[1].split('\n}')[0];
	return [...root.matchAll(/--([\w-]+):\s*(oklch\([^;]+\));/g)].map(([, name, value]) => ({ name, value }));
}
