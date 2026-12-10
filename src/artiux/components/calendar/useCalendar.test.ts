import { describe, expect, it, vi } from 'vitest';

import { createCalendarStore } from './useCalendar';

const day = (d: number, hour = 0) => new Date(2026, 5, d, hour);

describe('createCalendarStore', () => {
	it('range: seleciona início, fim e recomeça no terceiro clique', () => {
		const store = createCalendarStore();
		const { selectDate } = store.getState();

		selectDate(day(10, 15));
		expect(store.getState()).toMatchObject({ startDate: day(10), endDate: null });
		selectDate(day(12));
		expect(store.getState()).toMatchObject({ startDate: day(10), endDate: day(12) });
		selectDate(day(20));
		expect(store.getState()).toMatchObject({ startDate: day(20), endDate: null });
	});

	it('range: ordena quando o fim vem antes do início', () => {
		const store = createCalendarStore();
		store.getState().selectDate(day(12));
		store.getState().selectDate(day(10));
		expect(store.getState()).toMatchObject({ startDate: day(10), endDate: day(12) });
	});

	it('range: permite intervalo de um só dia', () => {
		const store = createCalendarStore();
		store.getState().selectDate(day(10));
		store.getState().selectDate(day(10));
		expect(store.getState()).toMatchObject({ startDate: day(10), endDate: day(10) });
	});

	it('single: cada seleção substitui a anterior', () => {
		const store = createCalendarStore();
		store.getState().setRange(false);
		store.getState().selectDate(day(10));
		store.getState().selectDate(day(12));
		expect(store.getState()).toMatchObject({ startDate: day(12), endDate: null });
	});

	it('setRange(false) assume hoje quando não há data e descarta o fim', () => {
		vi.useFakeTimers({ now: day(15, 13), toFake: ['Date'] });
		const store = createCalendarStore();
		store.getState().setRange(false);
		expect(store.getState()).toMatchObject({ range: false, startDate: day(15), endDate: null });

		store.setState({ range: true, startDate: day(1), endDate: day(3) });
		store.getState().setRange(false);
		expect(store.getState()).toMatchObject({ startDate: day(1), endDate: null });
	});

	it('reset limpa as datas e as stores são independentes', () => {
		const a = createCalendarStore();
		const b = createCalendarStore();
		a.getState().selectDate(day(10));
		expect(b.getState().startDate).toBeNull();
		a.getState().reset();
		expect(a.getState()).toMatchObject({ startDate: null, endDate: null });
	});
});
