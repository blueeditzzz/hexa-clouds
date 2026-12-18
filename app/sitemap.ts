import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://OWNER.github.io/REPO').replace(/\/$/, '');
  const routes: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
    { path: '', priority: 1, changeFrequency: 'weekly' },
    { path: '/plans', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/game-hosting', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/vps-hosting', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/infrastructure', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/status', priority: 0.6, changeFrequency: 'weekly' },
    { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/refund', priority: 0.3, changeFrequency: 'yearly' },
  ];
  return routes.map((route) => ({
    url: `${base}${route.path || '/'}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
