import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Cpu, Gamepad2, HardDrive, MessageCircle, ShieldCheck, Zap } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import Magnetic from '@/components/Magnetic';
import PlanCatalog from '@/components/PlanCatalog';
import SectionHeading from '@/components/SectionHeading';
import { getRuntimeSite, publicCatalogProps } from '@/lib/content';
import { PHOTOS } from '@/lib/photos';

export const metadata: Metadata = {
  title: 'Game Hosting',
  description:
    'HexaClouds game hosting for Minecraft Java & Bedrock: Xeon Platinum budget nodes and Ryzen 9 performance servers with NVMe storage and DDoS protection.',
  alternates: { canonical: '/game-hosting' },
};

export default async function GameHostingPage() {
  const site = await getRuntimeSite();
  const photo = PHOTOS['gaming-setup'];
  const gamePlans = site.plans.filter((p) => p.category === 'MINECRAFT');
  const budget = gamePlans.filter((p) => p.subCategory === 'BUDGET');
  const performance = gamePlans.filter((p) => p.subCategory === 'PERFORMANCE');
  const discord = site.discordUrl;
  const faqs = site.faqs.slice(0, 5);

  const specs = [
    { icon: Cpu, label: 'Budget nodes', value: 'Intel Xeon Platinum' },
    { icon: Zap, label: 'Performance nodes', value: 'High-clock Ryzen core' },
    { icon: HardDrive, label: 'Storage', value: 'NVMe SSD' },
    { icon: ShieldCheck, label: 'DDoS protection', value: '1 Gbps · every plan' },
  ];

  return (
    <AuthGate next="/game-hosting">
      <>
      <section className="hosting-hero" aria-labelledby="game-hero-title">
        <div className="hosting-hero-photo" aria-hidden="true">
          {photo && <img src={photo.file} alt="" width={1600} height={1066} />}
        </div>
        <div className="hosting-hero-shade" aria-hidden="true" />
        <div className="hosting-hero-grid" aria-hidden="true" />
        <div className="container hosting-hero-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> {site.content.gameHostingEyebrow}
          </p>
          <h1 id="game-hero-title" className="hosting-hero-title">
            Worlds that stay online <br />
            <span className="text-accent">when your whole squad joins.</span>
          </h1>
          <p className="hosting-hero-lede">{site.content.gameHostingLede}</p>
          <div className="hosting-hero-actions">
            <Magnetic href="#game-plans" className="btn-primary">
              See game plans <ArrowRight size={16} aria-hidden="true" />
            </Magnetic>
            <Magnetic href={discord} external className="btn-secondary">
              <MessageCircle size={16} aria-hidden="true" /> Deploy on Discord <ArrowUpRight size={14} aria-hidden="true" />
            </Magnetic>
          </div>
          <div className="hosting-hero-facts">
            <span><Gamepad2 size={15} aria-hidden="true" /> {gamePlans.length} Minecraft plans</span>
            <span><i className="signal-dot" aria-hidden="true" /> Instant deployment · Discord ordering</span>
            <span>Java &amp; Bedrock supported</span>
          </div>
          {photo && (
            <a className="photo-credit hosting-credit" href={photo.page} target="_blank" rel="noopener noreferrer">
              Photo: {photo.author} · {photo.license}
            </a>
          )}
        </div>
      </section>

      <section className="section hosting-games" data-atmosphere="plans" aria-labelledby="supported-games-title">
        <div className="container">
          <SectionHeading
            eyebrow="SUPPORTED GAMES"
            title={
              <span id="supported-games-title">
                One game, <span className="text-accent">done properly.</span>
              </span>
            }
            description="We only list games that HexaClouds genuinely supports. Today that is Minecraft, on both Java and Bedrock."
          />
          <div className="supported-game">
            <div className="supported-game-main">
              <span className="supported-game-icon" aria-hidden="true">
                <Gamepad2 size={34} />
              </span>
              <div>
                <h3>Minecraft</h3>
                <p>
                  Java &amp; Bedrock editions. Budget plans for friends, testing and small survival worlds. Performance plans for modpacks, public servers and busy communities.
                </p>
              </div>
            </div>
            <div className="supported-game-tags">
              <span>Minecraft Java</span>
              <span>Minecraft Bedrock</span>
              <span>Modpacks</span>
              <span>Plugins</span>
            </div>
          </div>

          <div className="hosting-spec-grid">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div className="hosting-spec" key={spec.label}>
                  <span className="hosting-spec-icon" aria-hidden="true"><Icon size={18} /></span>
                  <span className="hosting-spec-label">{spec.label}</span>
                  <strong>{spec.value}</strong>
                </div>
              );
            })}
          </div>

          <div className="hosting-series-grid">
            <article className="hosting-series" data-reveal>
              <p className="eyebrow">01 // BUDGET SERIES</p>
              <h3>Small worlds, honest pricing.</h3>
              <p>Intel Xeon Platinum nodes with 1 Gbps DDoS protection. Designed for friends, testing and small survival worlds.</p>
              <ul>
                {(budget[0]?.features || []).slice(0, 4).map((f) => (
                  <li key={f}><Check size={13} aria-hidden="true" /> {f}</li>
                ))}
                <li><Check size={13} aria-hidden="true" /> 2 automated backups included</li>
              </ul>
              <p className="hosting-series-meta">{budget.length} plans{budget.length ? ` · from ${site.settings.currencySymbol}${(Math.min(...budget.map((p) => p.monthlyPrice)) / 100).toLocaleString('en-IN')}/mo` : ''}</p>
            </article>
            <article className="hosting-series" data-reveal>
              <p className="eyebrow">02 // PERFORMANCE SERIES</p>
              <h3>High-clock power for busy servers.</h3>
              <p>Performance hosting with Java &amp; Bedrock support, modpack readiness and NVMe storage. Built for public communities.</p>
              <ul>
                {(performance[0]?.features || []).slice(0, 4).map((f) => (
                  <li key={f}><Check size={13} aria-hidden="true" /> {f}</li>
                ))}
                <li><Check size={13} aria-hidden="true" /> Up to 5 automated backups on Performance plans</li>
              </ul>
              <p className="hosting-series-meta">{performance.length} plans{performance.length ? ` · from ${site.settings.currencySymbol}${(Math.min(...performance.map((p) => p.monthlyPrice)) / 100).toLocaleString('en-IN')}/mo` : ''}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section hosting-plans" id="game-plans" data-atmosphere="plans" aria-labelledby="game-pricing-title">
        <div className="container">
          <SectionHeading
            eyebrow="MINECRAFT PRICING"
            title={
              <span id="game-pricing-title">
                Pick a tier. <span className="text-accent">Deploy in Discord.</span>
              </span>
            }
            description={`All ${gamePlans.length} Minecraft plans, including quarterly and yearly billing where available. Prices in ${site.settings.currencyCode}.`}
            action={
              <Magnetic href="/plans" className="btn-secondary btn-sm">
                Full catalog <ArrowRight size={15} aria-hidden="true" />
              </Magnetic>
            }
          />
          <PlanCatalog {...publicCatalogProps(site)} initialCategory="MINECRAFT" />
        </div>
      </section>

      <section className="section hosting-faq" data-atmosphere="community" aria-labelledby="game-faq-title">
        <div className="container hosting-faq-grid">
          <div>
            <SectionHeading
              eyebrow="GAME HOSTING FAQ"
              title={
                <span id="game-faq-title">
                  Questions, <span className="text-accent">answered.</span>
                </span>
              }
              description="The same answers shown on the main site, pulled from live site content managed in the admin panel."
            />
            <p className="hosting-faq-cta">
              Need a hand picking a plan?{' '}
              <a href={discord} target="_blank" rel="noopener noreferrer">
                Ask in the official Discord <ArrowUpRight size={13} aria-hidden="true" />
              </a>{' '}
              or <Link href="/contact">send a message</Link>.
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
