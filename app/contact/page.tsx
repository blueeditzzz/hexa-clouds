import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import { ArrowUpRight, Clock, Headphones, Mail, MessageCircle, Timer } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import FinalCTA from '@/components/FinalCTA';
import Link from 'next/link';
import { getRuntimeSite } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact HexaClouds for custom hardware requests, migration questions or billing inquiries. Email support@hexaclouds.fun or send an inquiry.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const site = await getRuntimeSite();
  const settings = site.settings;
  const discordUrl = site.discordUrl;
  return (
    <AuthGate next="/contact">
      <>
      <section className="page-head page-head-compact" data-atmosphere="about">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> SALES &amp; NOC
          </p>
          <h1 className="page-title">
            Contact
            <br />
            <span className="text-accent">HexaClouds.</span>
          </h1>
          <p className="page-lede">
            Have a custom hardware request, migration question or billing inquiry? Reach the engineering and sales team directly.
          </p>
        </div>
      </section>

      <section className="section contact-section" data-atmosphere="about" aria-labelledby="contact-form-title">
        <div className="container contact-grid">
          <div className="contact-form-card" data-reveal>
            <p className="eyebrow">SEND US A MESSAGE</p>
            <h2 id="contact-form-title">Tell us what you need.</h2>
            <ContactForm />
          </div>

          <aside className="contact-aside" data-reveal>
            <div className="contact-info-card">
              <span className="contact-info-icon" aria-hidden="true">
                <Mail size={18} />
              </span>
              <p className="eyebrow">DIRECT EMAIL</p>
              <a href={`mailto:${settings.supportEmail}`} className="contact-info-link">
                {settings.supportEmail}
              </a>
              <p>For account-specific requests, a support ticket gets the fastest response.</p>
            </div>
            <div className="contact-info-card">
              <span className="contact-info-icon" aria-hidden="true">
                <Timer size={18} />
              </span>
              <p className="eyebrow">RESPONSE SLA</p>
              <strong>{settings.contactResponseSla.replace(' Average Response', '')}</strong>
              <p>Average response time from the published contact page.</p>
            </div>
            <div className="contact-info-card">
              <span className="contact-info-icon" aria-hidden="true">
                <Clock size={18} />
              </span>
              <p className="eyebrow">OPERATING HOURS</p>
              <strong>24/7 Infrastructure NOC</strong>
              <p>Billing: 9 AM – 9 PM IST</p>
            </div>
            <div className="contact-info-card contact-info-card-accent">
              <span className="contact-info-icon" aria-hidden="true">
                <Headphones size={18} />
              </span>
              <p className="eyebrow">EXISTING CUSTOMER?</p>
              <p>Open a ticket in your client dashboard, or join Discord for direct help from the team.</p>
              <div className="contact-info-actions">
                <Link href="/dashboard?tab=support" className="text-link">
                  Open support ticket <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                  <MessageCircle size={14} aria-hidden="true" /> Discord community <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <FinalCTA />
    </>
    </AuthGate>
  );
}
