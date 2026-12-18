import Link from 'next/link';
import { ArrowUpRight, FileText, ShieldAlert } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import LegalContent from '@/components/LegalContent';

const legalNav = [
  { href: '/terms', label: 'Terms & Scam Policy' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/refund', label: 'Refund Policy' },
];

export default function LegalPageShell({
  eyebrow,
  title,
  accent,
  lede,
  content,
  extraTitle,
  extraSubtitle,
  extraItems,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  lede: string;
  content: string;
  extraTitle?: string;
  extraSubtitle?: string;
  extraItems?: string[];
}) {
  return (
    <>
      <section className="page-head page-head-compact" data-atmosphere="status">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> {eyebrow}
          </p>
          <h1 className="page-title">
            {title}
            <br />
            <span className="text-accent">{accent}</span>
          </h1>
          <p className="page-lede">{lede}</p>
        </div>
      </section>

      <section className="section legal-section" data-atmosphere="status">
        <div className="container legal-layout">
          <aside className="legal-aside" data-reveal>
            <p className="eyebrow">
              <FileText size={13} aria-hidden="true" /> LEGAL
            </p>
            <nav aria-label="Legal documents">
              {legalNav.map((item) => (
                <Link key={item.href} href={item.href} className="legal-nav-link">
                  {item.label} <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <div className="legal-aside-note">
              <ShieldAlert size={17} aria-hidden="true" />
              <p>
                Pay only through the official HexaClouds checkout or an official support ticket. Never send money through personal QR codes or unofficial DMs.
              </p>
            </div>
          </aside>

          <div className="legal-main" data-reveal>
            <article className="legal-card">
              <LegalContent content={content} />
            </article>

            {extraTitle && extraItems && (
              <article className="legal-card legal-card-warning">
                <p className="eyebrow">
                  <ShieldAlert size={14} aria-hidden="true" /> PAYMENT SECURITY
                </p>
                <h2>{extraTitle}</h2>
                {extraSubtitle && <p className="legal-warning-sub">{extraSubtitle}</p>}
                <ul className="legal-list legal-list-warning">
                  {extraItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            )}
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
