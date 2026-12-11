import { bundleSlugs, getComponentBundle } from '@/lib/componentBundle';

// Gerado só no build: em produção os fontes não existem no disco.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
	return bundleSlugs.map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
	return Response.json(getComponentBundle((await params).slug));
}
