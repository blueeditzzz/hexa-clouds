import { ArrowUpRight, Check, Gift, Headphones, MessageCircle, ShieldCheck, Star, Ticket } from 'lucide-react';
import Link from 'next/link';
import Magnetic from '@/components/Magnetic';
import SectionHeading from '@/components/SectionHeading';
import { BrandMark } from '@/components/BrandMark';
import { getRuntimeSite } from '@/lib/content';

const perks = [
  { icon: Gift, title: 'Free invite rewards', text: 'Earn 2–14 valid invites and claim a free hosting tier through an official ticket.' },
  { icon: Headphones, title: 'Human support', text: 'Setup, optimization, billing and troubleshooting help through Discord and tickets.' },
  { icon: Ticket, title: 'Ticket verification', text: 'Reward claims, custom builds and account requests are handled by the team.' },
  { icon: ShieldCheck, title: 'Official channels only', text: 'Always verify official staff and payment channels inside the server.' },
];

export default async function Community() {
  const site = await getRuntimeSite();
  const { settings, discordUrl, officialInviteCode, faqs } = site;
  return (
    <section id="community" className="section community" data-atmosphere="community" aria-labelledby="community-title">
      <div className="container">
        <div className="community-card" data-reveal>
          <div className="community-copy">
            <p className="eyebrow">
              <span className="overline-mark" aria-hidden="true" /> COMMUNITY // DISCORD
            </p>
            <h2 id="community-title" className="community-title">
              Build with the
              <br />
              <span>HexaClouds community.</span>
            </h2>
            <p className="community-lede">
              Get setup help, talk directly to the team and claim invite rewards. The official Discord is where server owners, bot developers and the HexaClouds crew meet.
            </p>

            <ul className="community-perks">
              {perks.map((perk) => {
                const Icon = perk.icon;
                return (
                  <li key={perk.title}>
                    <span className="perk-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div>
                      <h3>{perk.title}</h3>
                      <p>{perk.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="community-ctas">
              <Magnetic href={discordUrl} external className="btn-primary">
                <MessageCircle size={17} aria-hidden="true" /> Join Discord <ArrowUpRight size={15} aria-hidden="true" />
              </Magnetic>
              <Magnetic href="/dashboard?tab=support" className="btn-secondary">
                Open Support Ticket
              </Magnetic>
            </div>
            <p className="community-handle">
              Official invite: <strong>discord.gg/{officialInviteCode}</strong> · Never pay through personal QR codes or unofficial DMs.
            </p>
          </div>

          <div className="community-visual" aria-hidden="true">
            <div className="orbit orbit-1" />
            <div className="orbit orbit-2" />
            <div className="orbit orbit-3" />
            <div className="orbit-beam" />
            <div className="orbit-core">
              <BrandMark size={72} />
              <span className="orbit-core-tag">HEXA // COMMS</span>
            </div>
            <span className="orbit-chip orbit-chip-1">
              <i /> 24/7 SUPPORT
            </span>
            <span className="orbit-chip orbit-chip-2">FREE INVITE REWARDS</span>
            <span className="orbit-chip orbit-chip-3">2–14 VALID INVITES</span>
            <span className="orbit-chip orbit-chip-4">CLAIM VIA TICKET</span>
            <span className="orbit-satellite orbit-satellite-1" />
            <span className="orbit-satellite orbit-satellite-2" />
            <span className="orbit-satellite orbit-satellite-3" />
          </div>
        </div>

        <div className="testimonials">
          <SectionHeading
            eyebrow="FROM THE COMMUNITY"
            title={
              <>
                Trusted by server owners <span className="text-accent">&amp; developers.</span>
              </>
            }
            description={settings.testimonialsSubheadline}
          />
          <div className="testimonial-grid">
            {settings.testimonials.map((testimonial, index) => (
              <figure className="testimonial" key={testimonial.id} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
                <div className="testimonial-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
                  {Array.from({ length: testimonial.rating }, (_, star) => (
                    <Star key={star} size={14} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <blockquote>“{testimonial.quote}”</blockquote>
                <figcaption>
                  <span className="testimonial-avatar" aria-hidden="true">
                    {testimonial.author
                      .split(' ')
                      .map((part) => part[0])
                      .join('')}
                  </span>
                  <span>
                    <strong>{testimonial.author}</strong>
                    <em>
                      {testimonial.role} · {testimonial.serverName}
                    </em>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="faq-strip" data-reveal id="faq">
          <p className="eyebrow">QUICK ANSWERS</p>
          <div className="faq-grid">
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
          <p className="faq-strip-foot">
            <Check size={14} aria-hidden="true" /> Orders and deployments are handled by the HexaClouds team in the official Discord.{' '}
            <Link href="/dashboard" className="text-link">
              Open your client dashboard
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
