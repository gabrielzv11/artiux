import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import Tooltip from './tooltip';

function Demo(props: React.ComponentProps<typeof Tooltip>) {
	return (
		<Tooltip {...props}>
			<Tooltip.Trigger>Ajuda</Tooltip.Trigger>
			<Tooltip.Content className='extra'>Dica</Tooltip.Content>
		</Tooltip>
	);
}

describe('Tooltip', () => {
	it('aparece no hover e descreve o gatilho', async () => {
		const user = userEvent.setup();
		render(<Demo />);
		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
		await user.hover(screen.getByRole('button'));
		expect(await screen.findByRole('tooltip')).toHaveTextContent('Dica');
		expect(screen.getByRole('button')).toHaveAccessibleDescription('Dica');
	});

	it('aparece no foco e some com Escape', async () => {
		const user = userEvent.setup();
		render(<Demo />);
		await user.tab();
		expect(await screen.findByRole('tooltip')).toBeInTheDocument();
		await user.keyboard('{Escape}');
		await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
	});

	it('respeita open controlado e className', () => {
		render(<Demo open />);
		expect(document.querySelector('[data-slot="tooltip-content"]')).toHaveClass('extra');
	});
});
