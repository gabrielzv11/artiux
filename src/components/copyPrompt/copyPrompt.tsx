'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';

import { Button } from '@/artiux/components/button';
import type { PropRow } from '@/components/customize/propsTable';
import { buildPrompt, type ComponentBundle } from '@/lib/buildPrompt';

interface CopyPromptProps {
	usage: string;
	props?: PropRow[];
}

export function CopyPrompt({ usage, props }: CopyPromptProps) {
	const slug = usePathname().split('/').pop();
	const [loading, setLoading] = useState(false);

	const loadPrompt = async () => {
		const response = await fetch(`/prompts/${slug}`);
		if (!response.ok) throw new Error(`Falha ao carregar o prompt: ${response.status}`);
		return buildPrompt((await response.json()) as ComponentBundle, usage, props);
	};

	const copy = async () => {
		setLoading(true);
		try {
			if (typeof ClipboardItem === 'undefined') {
				await navigator.clipboard.writeText(await loadPrompt());
			} else {
				// O Safari só libera a cópia se o write() partir do clique, por isso ele recebe a promise.
				const blob = loadPrompt().then((prompt) => new Blob([prompt], { type: 'text/plain' }));
				await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
			}
			toast.success('Prompt copiado! Cole na sua IA.');
		} catch {
			toast.error('Não foi possível copiar o prompt.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='mt-6 w-max'>
			<Button variant='secondary' size='sm' ornament='sparkles' loading={loading} onClick={copy}>
				Copiar prompt
			</Button>
		</div>
	);
}
