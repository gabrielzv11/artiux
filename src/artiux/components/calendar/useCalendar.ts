'use client';

import dayjs from 'dayjs';
import { createStore } from 'zustand/vanilla';

interface CalendarState {
	range: boolean;
	startDate: Date | null;
	endDate: Date | null;

	setRange: (value: boolean) => void;
	selectDate: (date: Date) => void;
	reset: () => void;
}

export type CalendarStore = ReturnType<typeof createCalendarStore>;

export function getNextSelection(
	{ range, startDate, endDate }: Pick<CalendarState, 'range' | 'startDate' | 'endDate'>,
	date: Date
): Pick<CalendarState, 'startDate' | 'endDate'> {
	const selected = dayjs(date).startOf('day');

	// Seleção única, primeira data do intervalo ou recomeço de um intervalo completo
	if (!range || !startDate || endDate) {
		return { startDate: selected.toDate(), endDate: null };
	}

	const start = dayjs(startDate).startOf('day');

	return selected.isBefore(start)
		? { startDate: selected.toDate(), endDate: start.toDate() }
		: { startDate: start.toDate(), endDate: selected.toDate() };
}

export function createCalendarStore(initial: Partial<Pick<CalendarState, 'startDate' | 'endDate'>> = {}) {
	return createStore<CalendarState>((set) => ({
		range: true,
		startDate: initial.startDate ?? null,
		endDate: initial.endDate ?? null,

		setRange: (value) =>
			set((state) => {
				if (!value) {
					return {
						range: false,
						startDate: state.startDate ?? dayjs().startOf('day').toDate(),
						endDate: null,
					};
				}
				return { range: true };
			}),

		selectDate: (date) => set((state) => getNextSelection(state, date)),

		reset: () =>
			set({
				startDate: null,
				endDate: null,
			}),
	}));
}
