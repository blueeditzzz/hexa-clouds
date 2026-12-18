import type { Metadata } from 'next';
import AuthGate from '@/components/AuthGate';
import DashboardApp from '@/components/DashboardApp';
import { CATEGORY_ORDER } from '@/lib/catalog';
import { getRuntimeSite } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Client Dashboard',
  description: 'HexaClouds client dashboard: services, plans, support tickets, announcements and account settings.',
  alternates: { canonical: '/dashboard' },
};

export default async function DashboardPage() {
  const site = await getRuntimeSite();
  const catalog = {
    plans: site.plans.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      tagline: p.tagline,
      monthlyPrice: p.monthlyPrice,
      isFeatured: p.isFeatured,
      isFreeReward: p.isFreeReward,
    })),
    categories: CATEGORY_ORDER.map((category) => ({
      category,
      label: site.settings.categoryConfigs[category]?.label || category,
      count: site.plans.filter((p) => p.category === category).length,
    })),
    discordUrl: site.discordUrl,
    currencySymbol: site.settings.currencySymbol,
  };
  return (
    <AuthGate next="/dashboard">
      <DashboardApp catalogData={catalog} />
    </AuthGate>
  );
}
