import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from '.';

describe('Badge', () => {
	it('ativo por padrão, com fundo na cor primária', () => {
		render(<Badge>Novo</Badge>);
		expect(screen.getByText('Novo')).toHaveClass('bg-primary/15', 'text-primary', 'px-4');
	});

	it('inativo usa fundo de card e mantém a cor do texto', () => {
		render(
			<Badge active={false} color='success' size='sm' className='extra'>
				Novo
			</Badge>
		);
		expect(screen.getByText('Novo')).toHaveClass('bg-card', 'text-success', 'px-3', 'extra');
	});

	it.each([
		['left', 'firstElementChild', 'lg', 'size-5'],
		['right', 'lastElementChild', 'sm', 'size-4'],
	] as const)('ornamento à %s', (ornamentPosition, edge, size, iconClass) => {
		render(
			<Badge ornament='check' ornamentPosition={ornamentPosition} size={size}>
				<b>Novo</b>
			</Badge>
		);
		const icon = screen.getByText('Novo').parentElement![edge];
		expect(icon).toHaveAttribute('data-icon', 'check');
		expect(icon).toHaveClass(iconClass);
	});
});
