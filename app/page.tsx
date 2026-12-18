import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import AuthGate from '@/components/AuthGate';
import Community from '@/components/Community';
import FeatureShowcase from '@/components/FeatureShowcase';
import FinalCTA from '@/components/FinalCTA';
import Hero from '@/components/Hero';
import HostingWorlds from '@/components/HostingWorlds';
import InfraExplorer from '@/components/InfraExplorer';
import Intro from '@/components/Intro';
import Magnetic from '@/components/Magnetic';
import PlanCatalog from '@/components/PlanCatalog';
import ScrollStory from '@/components/ScrollStory';
import SectionHeading from '@/components/SectionHeading';
import StatusBoard from '@/components/StatusBoard';
import { getRuntimeSite, publicCatalogProps } from '@/lib/content';

export const metadata: Metadata = {
  title: 'HexaClouds — Next-Gen Game & Cloud Hosting',
  description:
    'Powered by AMD Ryzen 9 7950X, Gen4 NVMe RAID-10, and 1.2 Tbps Anycast DDoS Protection across India & Global Edge.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const site = await getRuntimeSite();
  const { settings, content, plans, heroLines } = site;
  return (
    <AuthGate next="/">
      <>
        <Intro />
        <Hero
          lines={heroLines}
          summary={content.heroSummary}
          primaryCta={content.heroPrimaryCta}
          secondaryCta={content.heroSecondaryCta}
          discordUrl={site.discordUrl}
          badgeText={settings.heroBadgeText}
        />
        <ScrollStory />
        <HostingWorlds />

        <section id="plans" className="section home-plans" data-atmosphere="plans" aria-labelledby="home-plans-title">
          <div className="container">
            <SectionHeading
              eyebrow="THE SHOWROOM"
              title={
                <span id="home-plans-title">
                  {'Official HexaClouds '}
                  <span className="text-accent">Hosting Catalog.</span>
                </span>
              }
              description={settings.pricingSubheadline}
              action={
                <Magnetic href="/plans" className="btn-secondary btn-sm">
                  Open full catalog <ArrowRight size={15} aria-hidden="true" />
                </Magnetic>
              }
            />
            <PlanCatalog {...publicCatalogProps(site)} />
          </div>
        </section>

        <FeatureShowcase />

        <section className="section home-infra" id="infrastructure" data-atmosphere="infra" aria-labelledby="home-infra-title">
          <div className="container">
            <SectionHeading
              eyebrow="THE MACHINE ROOM"
              title={
                <span id="home-infra-title">
                  Global low-latency edge. <span className="text-accent">Engineered in the open.</span>
                </span>
              }
              description="Touch a component to inspect the real HexaClouds stack — compute, storage, network, provisioning and edge regions."
              action={
                <Magnetic href="/infrastructure" className="btn-secondary btn-sm">
                  Full infrastructure <ArrowRight size={15} aria-hidden="true" />
                </Magnetic>
              }
            />
            <InfraExplorer />
            <div className="inline-cta" data-reveal>
              <p>
                <span>{plans.length} verified plans</span> across Minecraft, VPS, bots, development and extras. Orders and
                deployments start in the official HexaClouds Discord.
              </p>
              <Link href="/plans" className="text-link">
                Find your plan <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <StatusBoard compact />
        <Community />
        <FinalCTA />
      </>
    </AuthGate>
  );
}
