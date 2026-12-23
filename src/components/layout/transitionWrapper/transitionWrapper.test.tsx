import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import PageWrapper from './transitionWrapper';

describe('PageWrapper', () => {
	it('repassa as props e revela o conteúdo', async () => {
		render(
			<PageWrapper className='extra' data-testid='pagina'>
				Conteúdo
			</PageWrapper>
		);
		const page = screen.getByTestId('pagina');
		expect(page).toHaveClass('extra');
		expect(page).toHaveTextContent('Conteúdo');
		expect(page).toHaveStyle({ opacity: '0' });
		await waitFor(() => expect(page).toHaveStyle({ opacity: '1' }));
	});
});
