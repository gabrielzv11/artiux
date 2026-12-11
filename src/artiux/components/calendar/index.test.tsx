import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Calendar, type CalendarProps } from '.';

const date = (d: number) => new Date(2026, 5, d);
const button = (d: number) => screen.getByRole('button', { name: String(d) });

// Hoje = segunda, 15/06/2026; só o mês atual é renderizado.
function setup(props: CalendarProps = {}) {
	const onRangeChange = vi.fn();
	const view = render(<Calendar monthsBefore={0} monthsAfter={0} onRangeChange={onRangeChange} {...props} />);
	return { onRangeChange, ...view };
}

beforeEach(() => {
	vi.useFakeTimers({ now: new Date(2026, 5, 15, 10), toFake: ['Date'] });
});

describe('Calendar', () => {
	it('renderiza os dias do mês alinhados ao dia da semana', () => {
		const { container } = setup();
		expect(screen.getByRole('heading', { name: 'June de 2026' })).toBeInTheDocument();
		expect(screen.getAllByRole('button')).toHaveLength(30);
		// 01/06/2026 é segunda: uma célula vazia (domingo) antes.
		expect(container.querySelectorAll('div.h-10:empty')).toHaveLength(1);
	});

	it('renderiza os meses ao redor do atual', () => {
		setup({ monthsBefore: 1, monthsAfter: 2 });
		expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([
			'May de 2026',
			'June de 2026',
			'July de 2026',
			'August de 2026',
		]);
	});

	it('desabilita dias passados, mas não hoje', () => {
		setup();
		expect(button(14)).toBeDisabled();
		expect(button(15)).toBeEnabled();
	});

	it('disablePastDates={false} libera o passado', () => {
		setup({ disablePastDates: false });
		expect(button(1)).toBeEnabled();
	});

	it('desabilita dias da semana e datas específicas', () => {
		setup({ disabledWeekdays: [0], disabledDates: [date(17)] });
		expect(button(21)).toBeDisabled(); // domingo
		expect(button(17)).toBeDisabled();
		expect(button(18)).toBeEnabled();
	});

	it('allowClickOnDisabled deixa selecionar dia desabilitado', () => {
		const { onRangeChange } = setup({ allowClickOnDisabled: true });
		fireEvent.click(button(3));
		expect(onRangeChange).toHaveBeenLastCalledWith(date(3), null);
	});

	it('single: começa em hoje e troca a seleção no clique', () => {
		const { onRangeChange } = setup();
		expect(button(15)).toHaveClass('bg-primary');

		fireEvent.click(button(20));
		expect(onRangeChange).toHaveBeenLastCalledWith(date(20), null);
		expect(button(20)).toHaveClass('bg-primary');
		expect(button(15)).not.toHaveClass('bg-primary');
	});

	it('range: emite início e fim e pinta o intervalo', () => {
		const { onRangeChange, container } = setup({ range: true });
		fireEvent.click(button(18));
		expect(onRangeChange).toHaveBeenLastCalledWith(date(18), null);

		fireEvent.click(button(20));
		expect(onRangeChange).toHaveBeenLastCalledWith(date(18), date(20));
		expect(container.querySelectorAll('.bg-primary\\/15')).toHaveLength(3);
	});

	it('mostra o ponto dos dias com indicador', () => {
		setup({ indicators: [{ date: new Date(2026, 5, 25, 18) }] });
		expect(button(25).querySelector('[data-selected]')).toBeInTheDocument();
		expect(button(26).querySelector('[data-selected]')).not.toBeInTheDocument();
	});

	it('respeita startDate', () => {
		setup({ startDate: date(22) });
		expect(button(22)).toHaveClass('bg-primary');
	});

	it('controlado: notifica o clique, mas só muda quando o pai muda', () => {
		const { onRangeChange, rerender } = setup({ startDate: date(22) });
		expect(onRangeChange).not.toHaveBeenCalled();

		fireEvent.click(button(24));
		expect(onRangeChange).toHaveBeenLastCalledWith(date(24), null);
		expect(button(22)).toHaveClass('bg-primary');
		expect(button(24)).not.toHaveClass('bg-primary');

		rerender(<Calendar monthsBefore={0} monthsAfter={0} startDate={date(24)} />);
		expect(button(24)).toHaveClass('bg-primary');
		expect(button(22)).not.toHaveClass('bg-primary');
	});

	it('controlado: null deixa sem seleção, nem hoje', () => {
		const { container } = setup({ startDate: null });
		expect(container.querySelector('button.bg-primary')).not.toBeInTheDocument();
	});

	it('controlado com range: usa as datas do pai para completar o intervalo', () => {
		function Pai() {
			const [[start, end], setDates] = useState<[Date | null, Date | null]>([null, null]);
			return <Calendar range monthsBefore={0} monthsAfter={0} startDate={start} endDate={end} onRangeChange={(s, e) => setDates([s, e])} />;
		}
		const { container } = render(<Pai />);
		fireEvent.click(button(20));
		fireEvent.click(button(18));
		expect(button(18)).toHaveClass('bg-primary');
		expect(button(20)).toHaveClass('bg-primary');
		expect(container.querySelectorAll('.bg-primary\\/15')).toHaveLength(3);
	});

	it('não controlado: parte de defaultStartDate e defaultEndDate', () => {
		const { onRangeChange, container } = setup({ range: true, defaultStartDate: date(18), defaultEndDate: date(20) });
		expect(onRangeChange).not.toHaveBeenCalled();
		expect(container.querySelectorAll('.bg-primary\\/15')).toHaveLength(3);

		fireEvent.click(button(25));
		expect(button(25)).toHaveClass('bg-primary');
		expect(button(18)).not.toHaveClass('bg-primary');
	});

	it('não controlado, single: defaultStartDate substitui hoje', () => {
		setup({ defaultStartDate: date(22) });
		expect(button(22)).toHaveClass('bg-primary');
		expect(button(15)).not.toHaveClass('bg-primary');
	});
});
