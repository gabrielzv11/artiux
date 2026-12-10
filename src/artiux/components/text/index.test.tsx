import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Text } from '.';

describe('Text', () => {
	it.each([
		['h1', 'H1', 'text-2xl font-bold'],
		['h2', 'H2', 'text-2xl font-semibold'],
		['h3', 'H3', 'text-xl font-semibold'],
		['h4', 'H4', 'text-base font-semibold'],
		['h5', 'H5', 'text-xs font-medium'],
		['subtitle-1', 'H6', 'text-lg font-medium'],
		['subtitle-2', 'H6', 'text-base font-medium'],
		['body', 'P', 'text-base font-normal'],
		['description-1', 'P', 'text-sm font-normal'],
		['description-2', 'P', 'text-xs font-normal'],
		['action', 'SPAN', 'text-base font-semibold tracking-wider'],
		['caption', 'SMALL', 'text-base font-medium'],
	] as const)('%s renderiza <%s>', (typography, tag, classes) => {
		render(<Text typography={typography}>Olá</Text>);
		expect(screen.getByText('Olá').tagName).toBe(tag);
		expect(screen.getByText('Olá')).toHaveClass(classes);
	});

	it('body é o padrão; className sobrescreve e atributos são repassados', () => {
		render(
			<Text className='text-sm' id='x'>
				Olá
			</Text>
		);
		const el = screen.getByText('Olá');
		expect(el.tagName).toBe('P');
		expect(el).toHaveAttribute('id', 'x');
		expect(el).toHaveClass('text-sm');
		expect(el).not.toHaveClass('text-base');
	});
});
