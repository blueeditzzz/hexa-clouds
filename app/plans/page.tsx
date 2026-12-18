import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import { Activity, Globe2, ShieldCheck, Zap } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import PlanCatalog from '@/components/PlanCatalog';
import { getRuntimeSite, publicCatalogProps } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Hosting Plans & Pricing',
  description:
    'Official HexaClouds hosting catalog: Minecraft, VPS, Bot & App Hosting, Development Services and Extras built for speed and reliability.',
  alternates: { canonical: '/plans' },
};

const highlights = [
  { icon: Globe2, label: 'Active regions', value: '03' },
  { icon: ShieldCheck, label: 'DDoS protected', value: 'Every plan' },
  { icon: Zap, label: 'Provisioning', value: 'Instant' },
  { icon: Activity, label: 'Uptime target', value: '99.9%' },
];

export default async function PlansPage() {
  const site = await getRuntimeSite();
  const { settings, plans } = site;
  const categoryCount = Object.keys(settings.categoryConfigs).length;
  return (
    <AuthGate next="/plans">
      <>
      <section className="page-head" data-atmosphere="plans">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> OFFICIAL HEXACLOUDS CATALOG
          </p>
          <h1 className="page-title">
            Official HexaClouds
            <br />
            <span className="text-accent">Hosting Catalog.</span>
          </h1>
          <p className="page-lede">{settings.pricingSubheadline}</p>
          <div className="page-highlights">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div className="page-highlight" key={item.label}>
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              );
            })}
          </div>
          <p className="page-head-note">
            {plans.length} plans · {categoryCount} categories · Monthly, quarterly and yearly billing where available · Prices in {settings.currencyCode}
          </p>
        </div>
      </section>

      <section className="section plans-page-section" aria-label="Hosting catalog">
        <div className="container">
          <PlanCatalog {...publicCatalogProps(site)} />
        </div>
      </section>

      <FinalCTA />
    </>
    </AuthGate>
  );
}
