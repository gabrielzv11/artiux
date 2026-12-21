'use client';

import { Icon as LucideIcon, type LucideProps } from 'lucide-react';
import { DynamicIcon as LucideDynamicIcon, type IconName } from 'lucide-react/dynamic';

// O lucide não renderiza nada no servidor nem até o ícone carregar: um svg vazio com as mesmas props reserva o espaço.
// Fica num arquivo client porque o fallback é uma função, que um Server Component não pode passar adiante.
export function DynamicIcon({ ref, name, ...props }: LucideProps & { name: IconName }) {
	return <LucideDynamicIcon {...props} ref={ref} name={name} fallback={() => <LucideIcon {...props} iconNode={[]} />} />;
}
