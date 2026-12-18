import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Cpu, Gamepad2, Globe, HardDrive, Headphones, ShieldCheck } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import Magnetic from '@/components/Magnetic';
import SectionHeading from '@/components/SectionHeading';
import { getRuntimeSite } from '@/lib/content';
import { PHOTO_LIST } from '@/lib/photos';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'HexaClouds is a next-generation hosting provider focused on performance, reliability and scalability for gamers, bot developers and growing communities.',
  alternates: { canonical: '/about' },
};

const PILLAR_ICONS = {
  Cpu,
  HardDrive,
  Globe,
  ShieldCheck,
  Gamepad2,
  Headphones,
} as const;

const STAT_ICONS = {
  Activity: ShieldCheck,
  Cpu,
  ShieldCheck,
  Zap: Cpu,
} as const;

const PHOTO_ALT: Record<string, string> = {
  'server-racks': 'Rows of server racks inside the Amravati data centre',
  'server-hardware': 'Rack-mounted Wikimedia Foundation servers',
  'network-aisle': 'Front view of a data centre network aisle',
  'fiber-optics': 'Fiber optic cables prepared for network installation',
  'cpu-macro': 'Underside of an Intel processor with contact pads',
  'gaming-setup': 'Completed gaming PC setup with monitor, keyboard and tower',
  'gaming-rigs': 'Row of gaming computers at a gaming event',
  'gaming-keyboard': 'Backlit gaming keyboard in a dark room',
  'gaming-convention': 'Gaming stations at the Geneva Gaming Convention 2016',
};

export default async function AboutPage() {
  const site = await getRuntimeSite();
  const { settings, discordUrl } = site;
  return (
    <AuthGate next="/about">
      <>
      <section className="page-head" data-atmosphere="about">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> {settings.aboutTagline.toUpperCase()}
          </p>
          <h1 className="page-title">
            {settings.aboutTitle.replace('HexaClouds', '')}
            <span className="text-accent">HexaClouds.</span>
          </h1>
          <p className="page-lede">{settings.aboutIntro}</p>
          <div className="page-head-actions">
            <Magnetic href="/plans" className="btn-primary">
              Explore plans <ArrowRight size={16} aria-hidden="true" />
            </Magnetic>
            <Magnetic href={discordUrl} external className="btn-secondary">
              Join Discord <ArrowUpRight size={15} aria-hidden="true" />
            </Magnetic>
          </div>
        </div>
      </section>

      <section className="section about-pillars" data-atmosphere="about" aria-labelledby="pillars-title">
        <div className="container">
          <SectionHeading
            eyebrow="SIX PILLARS"
            title={
              <span id="pillars-title">
                Powering your potential. <span className="text-accent">On every layer.</span>
              </span>
            }
            description="The engineering principles behind every HexaClouds server, from the processor to the support ticket."
          />
          <div className="pillar-grid">
            {settings.aboutPillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[pillar.icon as keyof typeof PILLAR_ICONS] || Cpu;
              return (
                <article className="pillar-card" key={pillar.id} data-reveal style={{ transitionDelay: `${index * 55}ms` }}>
                  <div className="pillar-top">
                    <span className="pillar-icon" aria-hidden="true">
                      <Icon size={21} />
                    </span>
                    <span className="pillar-index">0{index + 1}</span>
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="stats-band" data-atmosphere="infra" aria-label="HexaClouds at a glance">
        <div className="container">
          <div className="stats-grid">
            {settings.statsBar.map((stat, index) => {
              const Icon = STAT_ICONS[stat.icon as keyof typeof STAT_ICONS] || ShieldCheck;
              return (
                <div className="stat-item" key={stat.label} data-reveal style={{ transitionDelay: `${index * 60}ms` }}>
                  <span className="stat-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <span className="stat-label">{stat.label}</span>
                  <strong>{stat.value}</strong>
                  <span className="stat-sub">{stat.sublabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section about-statement" data-atmosphere="community" aria-labelledby="statement-title">
        <div className="container">
          <div className="statement-card" data-reveal>
            <p className="eyebrow">THE HEXACLOUDS STANDARD</p>
            <h2 id="statement-title">
              Launch a game server, high-clock VPS or Discord bot on Indian and global infrastructure <span>in under 30 seconds.</span>
            </h2>
            <p>
              From private friend SMPs to expanding multiplayer communities and persistent bot ecosystems, HexaClouds is built for workloads that need to stay online and stay fast.
            </p>
            <div className="statement-actions">
              <Magnetic href="/plans" className="btn-primary">
                Explore plans <ArrowRight size={16} aria-hidden="true" />
              </Magnetic>
              <Magnetic href="/infrastructure" className="btn-secondary">
                See the infrastructure
              </Magnetic>
            </div>
          </div>
        </div>
      </section>

      <section className="section photo-credits-section" id="photography" data-atmosphere="about" aria-labelledby="credits-title">
        <div className="container">
          <SectionHeading
            eyebrow="PHOTOGRAPHY CREDITS"
            title={
              <span id="credits-title">
                Real photographs. <span className="text-accent">Open licenses.</span>
              </span>
            }
            description="Every photograph on this site is a real photo from Wikimedia Commons, credited below with its author and license. No AI-generated images are used."
          />
          <div className="credits-grid">
            {PHOTO_LIST.map((photo) => (
              <figure className="credit-card" key={photo.slug}>
                <img src={photo.file} alt={PHOTO_ALT[photo.slug] || photo.title} loading="lazy" decoding="async" width={photo.width} height={photo.height} />
                <figcaption>
                  <strong>{photo.title}</strong>
                  <span>
                    Photo by {photo.author} ·{' '}
                    {photo.licenseUrl ? (
                      <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">
                        {photo.license}
                      </a>
                    ) : (
                      photo.license
                    )}
                  </span>
                  <a href={photo.page} target="_blank" rel="noopener noreferrer">
                    Source on Wikimedia Commons <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
    </AuthGate>
  );
}
