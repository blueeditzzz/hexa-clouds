import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Cpu, Globe2, HardDrive, MessageCircle, Network, Server, ShieldCheck } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import Magnetic from '@/components/Magnetic';
import PlanCatalog from '@/components/PlanCatalog';
import SectionHeading from '@/components/SectionHeading';
import { getRuntimeSite, publicCatalogProps } from '@/lib/content';
import { PHOTOS } from '@/lib/photos';

export const metadata: Metadata = {
  title: 'VPS Hosting',
  description:
    'HexaClouds VPS hosting in Delhi, India: Intel Xeon Platinum and AMD Ryzen 9 9950X virtual servers with NVMe storage, root access and Cloudflare Magic Transit.',
  alternates: { canonical: '/vps-hosting' },
};

export default async function VpsHostingPage() {
  const site = await getRuntimeSite();
  const photo = PHOTOS['server-racks'];
  const aisle = PHOTOS['network-aisle'];
  const vpsPlans = site.plans.filter((p) => p.category === 'VPS');
  const cheap = vpsPlans.filter((p) => p.subCategory === 'CHEAP_VPS');
  const ryzen = vpsPlans.filter((p) => p.subCategory === 'RYZEN_VPS');
  const discord = site.discordUrl;
  const faqs = site.faqs.slice(0, 5);

  const networkFacts = [
    { icon: Cpu, label: 'Cheap VPS hardware', value: 'Intel Xeon Platinum' },
    { icon: Server, label: 'Ryzen VPS hardware', value: 'AMD Ryzen 9 9950X' },
    { icon: Globe2, label: 'Location', value: 'Delhi, India' },
    { icon: ShieldCheck, label: 'Edge protection', value: 'Cloudflare Magic Transit' },
  ];

  return (
    <AuthGate next="/vps-hosting">
      <>
      <section className="hosting-hero hosting-hero-vps" aria-labelledby="vps-hero-title">
        <div className="hosting-hero-photo" aria-hidden="true">
          {photo && <img src={photo.file} alt="" width={1600} height={1068} />}
        </div>
        <div className="hosting-hero-shade" aria-hidden="true" />
        <div className="hosting-hero-grid" aria-hidden="true" />
        <div className="container hosting-hero-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> {site.content.vpsHostingEyebrow}
          </p>
          <h1 id="vps-hero-title" className="hosting-hero-title">
            Root access. <br />
            <span className="text-accent">No noisy neighbours.</span>
          </h1>
          <p className="hosting-hero-lede">{site.content.vpsHostingLede}</p>
          <div className="hosting-hero-actions">
            <Magnetic href="#vps-plans" className="btn-primary">
              See VPS plans <ArrowRight size={16} aria-hidden="true" />
            </Magnetic>
            <Magnetic href={discord} external className="btn-secondary">
              <MessageCircle size={16} aria-hidden="true" /> Deploy on Discord <ArrowUpRight size={14} aria-hidden="true" />
            </Magnetic>
          </div>
          <div className="hosting-hero-facts">
            <span><Server size={15} aria-hidden="true" /> {vpsPlans.length} VPS plans</span>
            <span><i className="signal-dot" aria-hidden="true" /> Delhi, India · dedicated IPv4 options</span>
            <span>Full root access</span>
          </div>
          {photo && (
            <a className="photo-credit hosting-credit" href={photo.page} target="_blank" rel="noopener noreferrer">
              Photo: {photo.author} · {photo.license}
            </a>
          )}
        </div>
      </section>

      <section className="section hosting-games" data-atmosphere="infra" aria-labelledby="vps-stack-title">
        <div className="container">
          <SectionHeading
            eyebrow="HARDWARE &amp; NETWORK"
            title={
              <span id="vps-stack-title">
                Every spec comes from <span className="text-accent">the real catalog.</span>
              </span>
            }
            description="No invented hardware. These values come from the published HexaClouds VPS plans and infrastructure data."
          />

          <div className="hosting-spec-grid">
            {networkFacts.map((fact) => {
              const Icon = fact.icon;
              return (
                <div className="hosting-spec" key={fact.label}>
                  <span className="hosting-spec-icon" aria-hidden="true"><Icon size={18} /></span>
                  <span className="hosting-spec-label">{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              );
            })}
          </div>

          <div className="hosting-series-grid">
            <article className="hosting-series" data-reveal>
              <p className="eyebrow">01 // CHEAP VPS · INTEL XEON PLATINUM</p>
              <h3>Cost-efficient virtual servers.</h3>
              <p>
                Delhi, India · Intel Xeon Platinum nodes. Each plan includes a dedicated IPv4 address, NVMe storage, root access and Cloudflare Magic Transit.
              </p>
              <ul>
                {(cheap[0]?.features || []).slice(0, 5).map((f) => (
                  <li key={f}><Check size={13} aria-hidden="true" /> {f}</li>
                ))}
              </ul>
              <p className="hosting-series-meta">{cheap.length} plans{cheap.length ? ` · from ${site.settings.currencySymbol}${(Math.min(...cheap.map((p) => p.monthlyPrice)) / 100).toLocaleString('en-IN')}/mo` : ''}</p>
            </article>
            <article className="hosting-series" data-reveal>
              <p className="eyebrow">02 // RYZEN 9 VPS · DELHI</p>
              <h3>High-clock Ryzen 9 compute.</h3>
              <p>
                High-clock AMD Ryzen 9 9950X performance with NVMe storage and full root access. Dedicated IPv4 is available as an add-on for ₹199.
              </p>
              <ul>
                {(ryzen[0]?.features || []).slice(0, 5).map((f) => (
                  <li key={f}><Check size={13} aria-hidden="true" /> {f}</li>
                ))}
              </ul>
              <p className="hosting-series-meta">{ryzen.length} plans{ryzen.length ? ` · from ${site.settings.currencySymbol}${(Math.min(...ryzen.map((p) => p.monthlyPrice)) / 100).toLocaleString('en-IN')}/mo` : ''}</p>
            </article>
          </div>

          <div className="vps-os-note" data-reveal>
            <div className="vps-os-icon" aria-hidden="true"><HardDrive size={20} /></div>
            <div>
              <h3>Operating systems &amp; setup</h3>
              <p>
                The published catalog does not list fixed OS templates. Tell the team which operating system or stack you need when you order in Discord, and they will confirm what is available for your plan.
              </p>
            </div>
            <a href={discord} target="_blank" rel="noopener noreferrer" className="text-link">
              Ask about OS options <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          {aisle && (
            <figure className="vps-photo-strip" data-reveal>
              <img
                src={aisle.file}
                alt="Front view of a data centre network aisle with server racks and cables"
                loading="lazy"
                decoding="async"
                width={1600}
                height={1066}
              />
              <figcaption>
                <span>
                  <Network size={15} aria-hidden="true" /> Published regions: Delhi · Mumbai · Singapore
                </span>
                <a className="photo-credit" href={aisle.page} target="_blank" rel="noopener noreferrer">
                  Photo: {aisle.author} · {aisle.license}
                </a>
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="section hosting-plans" id="vps-plans" data-atmosphere="plans" aria-labelledby="vps-pricing-title">
        <div className="container">
          <SectionHeading
            eyebrow="VPS PRICING"
            title={
              <span id="vps-pricing-title">
                Compare every VPS. <span className="text-accent">Then deploy.</span>
              </span>
            }
            description={`All ${vpsPlans.length} VPS plans in the official catalog, with a side-by-side comparison view. Prices in ${site.settings.currencyCode}.`}
            action={
              <Magnetic href="/plans" className="btn-secondary btn-sm">
                Full catalog <ArrowRight size={15} aria-hidden="true" />
              </Magnetic>
            }
          />
          <PlanCatalog {...publicCatalogProps(site)} initialCategory="VPS" />
        </div>
      </section>

      <section className="section hosting-faq" data-atmosphere="community" aria-labelledby="vps-faq-title">
        <div className="container hosting-faq-grid">
          <div>
            <SectionHeading
              eyebrow="VPS FAQ"
              title={
                <span id="vps-faq-title">
                  Before you <span className="text-accent">deploy.</span>
                </span>
              }
              description="Answers managed in the admin panel and shared with the main site."
            />
            <p className="hosting-faq-cta">
              Need a custom setup?{' '}
              <a href={discord} target="_blank" rel="noopener noreferrer">
                Talk to the team on Discord <ArrowUpRight size={13} aria-hidden="true" />
              </a>{' '}
              or <Link href="/contact">contact sales</Link>.
            </p>
          </div>
          <div className="faq-grid hosting-faq-list">
            {faqs.map((faq) => (
              <details key={faq.id} className="faq-item">
                <summary>
                  <span>{faq.question}</span>
                  <span className="faq-plus" aria-hidden="true" />
                </summary>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
    </AuthGate>
  );
}
