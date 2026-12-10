import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useIsMobile } from './use-mobile';

describe('useIsMobile', () => {
	it.each([
		[767, true],
		[768, true],
		[769, false],
	])('usa 768px como breakpoint padrão (%ipx → %s)', (width, expected) => {
		window.innerWidth = width;
		expect(renderHook(() => useIsMobile()).result.current).toBe(expected);
	});

	it('aceita outro breakpoint', () => {
		window.innerWidth = 900;
		expect(renderHook(() => useIsMobile('998')).result.current).toBe(true);
	});

	it('reage ao resize', () => {
		const { result } = renderHook(() => useIsMobile());
		expect(result.current).toBe(false);

		act(() => {
			window.innerWidth = 500;
			window.dispatchEvent(new Event('resize'));
		});
		expect(result.current).toBe(true);
	});
});
