import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { pageAnimation } from '.';

const root = document.documentElement;
const animate = vi.fn();

beforeEach(() => {
	animate.mockReset();
	root.animate = animate;
	vi.stubGlobal('innerWidth', 1000);
	vi.stubGlobal('innerHeight', 800);
});

afterEach(() => {
	root.removeAttribute('style');
});

describe('pageAnimation', () => {
	it.each([
		['vertical', 'translateY'],
		['horizontal', 'translateX'],
	] as const)('slide %s anima a página antiga e a nova', (direction, transform) => {
		pageAnimation({ direction });
		expect(animate).toHaveBeenCalledTimes(2);

		const [[oldFrames, oldOptions], [newFrames, newOptions]] = animate.mock.calls;
		expect(oldOptions.pseudoElement).toBe('::view-transition-old(root)');
		expect(oldFrames[1].transform).toBe(`${transform}(-100px)`);
		expect(newOptions.pseudoElement).toBe('::view-transition-new(root)');
		expect(newFrames[0].transform).toBe(`${transform}(100%)`);
	});

	it('slide parte do centro da tela ou da origem informada', () => {
		pageAnimation({});
		expect(root.style.transformOrigin).toContain('500px 400px');
		pageAnimation({ expansionOrigin: { x: 10, y: 20 } });
		expect(root.style.transformOrigin).toContain('10px 20px');
	});

	it('expansable abre um círculo até o canto mais distante', () => {
		pageAnimation({ type: 'expansable', expansionOrigin: { x: 100, y: 100 } });
		const radius = Math.hypot(900, 700);
		expect(animate).toHaveBeenCalledExactlyOnceWith(
			[{ clipPath: 'circle(0px at 100px 100px)' }, { clipPath: `circle(${radius}px at 100px 100px)` }],
			expect.objectContaining({ pseudoElement: '::view-transition-new(root)' })
		);
	});

	it('expansable sem origem não anima', () => {
		pageAnimation({ type: 'expansable' });
		expect(animate).not.toHaveBeenCalled();
	});
});
