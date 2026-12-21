import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import type { SVGProps } from 'react';
import { afterEach, vi } from 'vitest';

// Animações terminam no próximo frame, para os testes não esperarem transições.
MotionGlobalConfig.skipAnimations = true;

// O DynamicIcon carrega cada ícone por import dinâmico; nos testes basta saber qual ícone foi pedido.
vi.mock('lucide-react/dynamic', () => ({
	DynamicIcon: ({ name, size, fallback: _, ...props }: SVGProps<SVGSVGElement> & { name: string; size: number; fallback?: unknown }) => (
		<svg data-icon={name} width={size} height={size} {...props} />
	),
}));

// APIs de navegador que o jsdom não implementa.
class ObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
	takeRecords() {
		return [];
	}
}
window.ResizeObserver = ObserverStub as unknown as typeof ResizeObserver;
window.IntersectionObserver = ObserverStub as unknown as typeof IntersectionObserver;

Element.prototype.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};

// Só entende max-width: para simular mobile, reduza window.innerWidth antes do render.
window.matchMedia = (query) => {
	const maxWidth = Number(/max-width:\s*(\d+)/.exec(query)?.[1] ?? -1);
	return {
		matches: window.innerWidth <= maxWidth,
		media: query,
		onchange: null,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
		dispatchEvent: () => false,
	};
};

const desktopWidth = window.innerWidth;

afterEach(() => {
	cleanup();
	window.innerWidth = desktopWidth;
	document.body.removeAttribute('style');
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});
