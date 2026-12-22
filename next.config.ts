import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	// O MCP lê os fontes a cada chamada, então eles precisam ir junto com a função para produção.
	outputFileTracingIncludes: {
		'/api/mcp': ['./src/**/*.{ts,tsx,css}', './package.json'],
	},
};

export default nextConfig;
