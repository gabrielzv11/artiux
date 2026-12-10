import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import { MouseClick } from './mouseClick';

function Demo() {
	const ref = useRef<HTMLButtonElement>(null) as React.RefObject<HTMLButtonElement>;
	return (
		<>
			<button ref={ref}>Copiar</button>
			<MouseClick targetRef={ref} />
		</>
	);
}

describe('MouseClick', () => {
	it('não renderiza nada antes do clique', () => {
		const { container } = render(<Demo />);
		expect(container.querySelector('.bg-green-500')).not.toBeInTheDocument();
	});

	it('solta 8 partículas na posição do clique', () => {
		const { container } = render(<Demo />);
		fireEvent.click(screen.getByRole('button'), { clientX: 30, clientY: 40 });
		const particles = container.querySelectorAll('.bg-green-500');
		expect(particles).toHaveLength(8);
		expect(particles[0]).toHaveStyle({ left: '30px', top: '40px' });
	});

	it('ignora cliques fora do alvo', () => {
		const { container } = render(<Demo />);
		fireEvent.click(document.body);
		expect(container.querySelector('.bg-green-500')).not.toBeInTheDocument();
	});
});
