import { beforeEach, describe, expect, it, vi } from 'vitest';

import { pageAnimation } from './pageAnimation';

const animate = vi.fn();

beforeEach(() => {
	animate.mockReset();
	document.documentElement.animate = animate;
});

describe('pageAnimation (To Left)', () => {
	it.each([
		['horizontal', 'translateX'],
		['vertical', 'translateY'],
	] as const)('%s desloca a página antiga e traz a nova', (direction, transform) => {
		pageAnimation({ direction });
		expect(animate).toHaveBeenCalledTimes(2);

		const [[oldFrames, oldOptions], [newFrames, newOptions]] = animate.mock.calls;
		expect(oldOptions.pseudoElement).toBe('::view-transition-old(root)');
		expect(oldFrames).toEqual([
			{ opacity: 1, scale: 1, transform: `${transform}(0)` },
			{ opacity: 0.5, scale: 0.9, transform: `${transform}(-100px)` },
		]);
		expect(newOptions.pseudoElement).toBe('::view-transition-new(root)');
		expect(newFrames).toEqual([{ transform: `${transform}(100%)` }, { transform: `${transform}(0)` }]);
	});

	it('as duas páginas animam em sincronia', () => {
		pageAnimation({ direction: 'horizontal' });
		const [[, { pseudoElement: _old, ...oldTiming }], [, { pseudoElement: _new, ...newTiming }]] = animate.mock.calls;
		expect(oldTiming).toEqual(newTiming);
		expect(oldTiming).toMatchObject({ duration: 1000, fill: 'forwards' });
	});
});
