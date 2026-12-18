import type { NextConfig } from 'next';
const rawBase = (process.env.NEXT_PUBLIC_BASE_PATH || '').trim();
const basePath = rawBase && rawBase !== '/' ? `/${rawBase.replace(/^\/+|\/+$/g, '')}` : '';
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
