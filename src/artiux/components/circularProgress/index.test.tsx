import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { CircularProgress } from '.';

it('CircularProgress renderiza o spinner e repassa props', () => {
	render(<CircularProgress role='status' aria-label='Carregando' className='size-4' />);
	const svg = screen.getByRole('status', { name: 'Carregando' });
	expect(svg).toHaveClass('animate-spinner-rotate', 'size-4');
	expect(svg).not.toHaveClass('size-8');
	expect(svg.querySelector('circle')).toHaveClass('animate-spinner-dash');
});
