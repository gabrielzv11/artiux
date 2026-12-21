import { render, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import { Icon } from '.';

// Aqui interessa o carregamento real, que o setup substitui por um mock.
vi.unmock('lucide-react/dynamic');

it('reserva o espaço no HTML do servidor e mantém os atributos quando o ícone carrega', async () => {
	const element = <Icon icon='check' size='lg' className='size-4' aria-label='Ok' />;
	const container = document.createElement('div');
	container.innerHTML = renderToString(element);
	const attributes = () => Object.fromEntries([...container.querySelector('svg')!.attributes].map(({ name, value }) => [name, value]));

	const placeholder = attributes();
	expect(placeholder).toMatchObject({ width: '24', height: '24', 'aria-label': 'Ok' });
	expect(container.querySelector('svg')).toHaveClass('size-4');
	expect(container.querySelector('svg')).toBeEmptyDOMElement();

	document.body.append(container);
	render(element, { container, hydrate: true });
	await waitFor(() => expect(container.querySelector('svg path')).toBeInTheDocument());
	expect(attributes()).toEqual(placeholder);
});
