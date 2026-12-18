'use client';

import dynamic from 'next/dynamic';
import { ArrowRight, ArrowUpRight, LayoutDashboard, MessageCircle } from 'lucide-react';
import Magnetic from '@/components/Magnetic';
import { asset } from '@/lib/assets';

const HeroScene = dynamic(() => import('@/components/HeroScene'), {
  ssr: false,
  loading: () => (
    <div className="hero-scene hero-fallback" aria-hidden="true">
      <div className="fallback-core">
        <div className="fallback-ring fallback-ring-1" />
        <div className="fallback-ring fallback-ring-2" />
        <div className="fallback-gem" />
      </div>
    </div>
  ),
});

export default function Hero({
  lines,
  summary,
  primaryCta,
  secondaryCta,
  discordUrl,
  badgeText,
}: {
  lines: string[];
  summary: string;
  primaryCta: string;
  secondaryCta: string;
  discordUrl: string;
  badgeText?: string;
}) {
  return (
    <section className="hero" data-atmosphere="core" aria-labelledby="hero-title">
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-photo" style={{ backgroundImage: "url('" + asset('/images/photos/server-racks.jpg') + "')" }} />
        <div className="hero-glow hero-glow-a" />
        <div className="hero-glow hero-glow-b" />
        <div className="hero-grid-plane" />
      </div>
      <HeroScene />
      <div className="hero-vignette" aria-hidden="true" />

      <div className="hero-topline container" aria-hidden="true">
        <span>
          <i className="signal-dot" /> HEXACLOUDS // INDIA &amp; GLOBAL EDGE
        </span>
        <span className="hero-topline-right">INFRASTRUCTURE ONLINE · 03 REGIONS · 24/7 NOC</span>
      </div>

      <div className="hero-content container">
        <p className="hero-overline">
          <span className="overline-mark" aria-hidden="true" />
          {badgeText || 'NEXT-GEN GAME & CLOUD HOSTING'}
        </p>
        <h1 id="hero-title" className="hero-title">
          {lines.map((line, index) => (
            <span
              key={`${line}-${index}`}
              className={`hero-line ${index === 1 ? 'hero-line-glow' : ''} ${index === lines.length - 1 ? 'hero-line-accent' : ''}`}
            >
              {line}
            </span>
          ))}
        </h1>

        <div className="hero-lower">
          <div className="hero-copy">
            <p className="hero-summary">{summary}</p>
            <div className="hero-ctas">
              <Magnetic href="/plans" className="btn-primary">
                {primaryCta} <ArrowRight size={17} aria-hidden="true" />
              </Magnetic>
              <Magnetic href="/dashboard" className="btn-secondary">
                <LayoutDashboard size={16} aria-hidden="true" /> {secondaryCta}
              </Magnetic>
              <Magnetic href={discordUrl} external className="btn-ghost">
                <MessageCircle size={16} aria-hidden="true" /> Join Discord <ArrowUpRight size={14} aria-hidden="true" />
              </Magnetic>
            </div>
          </div>

          <div className="hero-readout" aria-label="Infrastructure highlights">
            <div className="readout-item">
              <span className="readout-label">UPTIME TARGET</span>
              <span className="readout-value">99.9%</span>
            </div>
            <div className="readout-item">
              <span className="readout-label">ANYCAST SHIELD</span>
              <span className="readout-value">1.2 Tbps</span>
            </div>
            <div className="readout-item">
              <span className="readout-label">PROVISIONING</span>
              <span className="readout-value">Instant</span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-footer container">
        <a href="#story" className="hero-scroll" aria-label="Scroll to explore the HexaClouds infrastructure story">
          <span className="hero-scroll-line" aria-hidden="true" />
          <span>Scroll to enter the network</span>
        </a>
        <span className="hero-coords" aria-hidden="true">
          28.6139° N · 77.2090° E · DEL-01
        </span>
      </div>
    </section>
  );
}
