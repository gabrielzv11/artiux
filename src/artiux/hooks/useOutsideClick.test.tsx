import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useOutsideClick } from './useOutsideClick';

function Box({ onOutside }: { onOutside: () => void }) {
	const ref = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
	useOutsideClick(ref, onOutside);
	return (
		<>
			<div ref={ref}>
				<span>dentro</span>
			</div>
			<span>fora</span>
		</>
	);
}

describe('useOutsideClick', () => {
	it.each(['mouseDown', 'touchStart'] as const)('chama o callback só em %s fora do elemento', (event) => {
		const onOutside = vi.fn();
		render(<Box onOutside={onOutside} />);

		fireEvent[event](screen.getByText('dentro'));
		expect(onOutside).not.toHaveBeenCalled();

		fireEvent[event](screen.getByText('fora'));
		expect(onOutside).toHaveBeenCalledTimes(1);
	});

	it('remove os listeners ao desmontar', () => {
		const onOutside = vi.fn();
		render(<Box onOutside={onOutside} />).unmount();

		fireEvent.mouseDown(document.body);
		expect(onOutside).not.toHaveBeenCalled();
	});
});
