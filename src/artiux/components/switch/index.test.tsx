import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Switch } from '.';

const el = () => screen.getByRole('switch');

describe('Switch', () => {
	it('alterna por clique e por teclado', async () => {
		const user = userEvent.setup();
		const onCheckedChange = vi.fn();
		render(<Switch onCheckedChange={onCheckedChange} className='extra' />);
		expect(el()).not.toBeChecked();
		expect(el()).toHaveClass('extra');

		await user.click(el());
		expect(el()).toBeChecked();
		await user.keyboard(' ');
		expect(el()).not.toBeChecked();
		expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
	});

	it('controlado só muda quando checked muda', async () => {
		const user = userEvent.setup();
		const { rerender } = render(<Switch checked={false} />);
		await user.click(el());
		expect(el()).not.toBeChecked();
		rerender(<Switch checked />);
		expect(el()).toBeChecked();
	});

	it('disabled não alterna', async () => {
		const user = userEvent.setup();
		const onCheckedChange = vi.fn();
		render(<Switch disabled defaultChecked onCheckedChange={onCheckedChange} />);
		await user.click(el());
		expect(el()).toBeChecked();
		expect(onCheckedChange).not.toHaveBeenCalled();
	});
});
