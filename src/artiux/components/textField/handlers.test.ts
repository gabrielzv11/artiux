import { describe, expect, it } from 'vitest';

import { customTypeHandlers } from './handlers';

const { currency } = customTypeHandlers;
// O Intl separa "R$" do número com espaço não separável.
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('customTypeHandlers.currency', () => {
	it('começa em zero', () => {
		expect(plain(currency.initialDisplay())).toBe('R$ 0,00');
	});

	it.each([
		['R$ 1.234,56', 'R$ 1.234,56', 1234.56],
		['5', 'R$ 0,05', 0.05],
		['abc', 'R$ 0,00', 0],
		['', 'R$ 0,00', 0],
	])('onChange(%j)', (raw, display, value) => {
		const result = currency.onChange(raw);
		expect(plain(result.display)).toBe(display);
		expect(result).toMatchObject({ formValue: value, prevNumeric: value });
	});

	it('syncDisplay só atualiza quando o valor mudou', () => {
		const state = { display: 'x', prevNumeric: 10 };
		expect(currency.syncDisplay(10, state)).toBeNull();
		const next = currency.syncDisplay(19.99, state)!;
		expect(plain(next.display)).toBe('R$ 19,99');
		expect(next.prevNumeric).toBe(19.99);
		expect(plain(currency.syncDisplay(undefined, state)!.display)).toBe('R$ 0,00');
	});

	it('inputProps expõe o valor formatado com teclado numérico', () => {
		expect(currency.inputProps({ display: 'R$ 1,00', prevNumeric: 1 })).toEqual({ value: 'R$ 1,00', inputMode: 'numeric' });
	});
});
