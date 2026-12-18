import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://OWNER.github.io/REPO').replace(/\/$/, '');
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/dashboard/', '/reset-password/', '/auth/'] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
