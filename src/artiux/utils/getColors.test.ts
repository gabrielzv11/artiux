import { expect, it } from 'vitest';

import { getColors } from './getColors';

it.each([
	['primary', 'primary-foreground'],
	['warning', 'white'],
	['destructive', 'white'],
	['success', 'white'],
	['info', 'info-foreground'],
] as const)('getColors(%s)', (color, foreground) => {
	expect(getColors(color)).toEqual({ background: color, foreground });
});
