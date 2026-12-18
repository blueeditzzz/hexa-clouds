import Link from 'next/link';
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import { WordMark } from '@/components/BrandMark';
import { getRuntimeSite } from '@/lib/content';

function FooterLink({ href, label, external }: { href: string; label: string; external?: boolean }) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="footer-link">
        {label}
        <ArrowUpRight size={12} aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link href={href} className="footer-link">
      {label}
    </Link>
  );
}

export default async function Footer() {
  const site = await getRuntimeSite();
  const { settings, discordUrl, officialInviteCode } = site;
  const supportEmail = settings.supportEmail || 'support@hexaclouds.fun';
  const panelUrl = settings.panelUrl || 'https://panel.hexaclouds.fun';

  const platformLinks = [
    { label: 'Hosting Plans', href: '/plans' },
    { label: 'Game Hosting', href: '/game-hosting' },
    { label: 'VPS Hosting', href: '/vps-hosting' },
    { label: 'Infrastructure', href: '/infrastructure' },
    { label: 'Client Dashboard', href: '/dashboard' },
    { label: 'Deploy on Discord', href: discordUrl, external: true },
    { label: 'Network Status', href: '/status' },
    { label: 'Game Panel', href: panelUrl, external: true },
  ];
  const hostingLinks = [
    { label: 'Minecraft Hosting', href: '/game-hosting' },
    { label: 'VPS Hosting', href: '/vps-hosting' },
    { label: 'Bot & App Hosting', href: '/plans' },
    { label: 'Development Plans', href: '/plans' },
    { label: 'Domains, Add-ons & Setup', href: '/plans' },
  ];
  const supportLinks = [
    { label: 'Support Tickets', href: '/dashboard?tab=support' },
    { label: 'Contact Sales & NOC', href: '/contact' },
    { label: 'About & Photography Credits', href: '/about' },
    { label: 'Terms & Scam Policy', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Refund Policy', href: '/refund' },
  ];

  return (
    <footer className="footer">
      <div className="footer-glow" aria-hidden="true" />
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" aria-label="HexaClouds home" className="footer-logo">
            <WordMark />
          </Link>
          <p className="footer-tagline">{settings.footerText}</p>
          <div className="footer-contact">
            <a href={`mailto:${supportEmail}`} className="footer-contact-link">
              <Mail size={15} aria-hidden="true" />
              {supportEmail}
            </a>
            <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="footer-contact-link">
              <MessageCircle size={15} aria-hidden="true" />
              discord.gg/{officialInviteCode}
            </a>
          </div>
          <div className="footer-status">
            <span className="footer-status-dot" aria-hidden="true" />
            <span>India &amp; global edge · 99.9% uptime target</span>
          </div>
        </div>

        <div className="footer-col">
          <h2>Platform</h2>
          <ul>
            {platformLinks.map((link) => (
              <li key={link.label}>
                <FooterLink {...link} />
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h2>Hosting</h2>
          <ul>
            {hostingLinks.map((link) => (
              <li key={link.label}>
                <FooterLink {...link} />
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h2>Support &amp; Legal</h2>
          <ul>
            {supportLinks.map((link) => (
              <li key={link.label}>
                <FooterLink {...link} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>{settings.footerCopyright}</p>
        <p>{settings.companyAddress}</p>
      </div>
    </footer>
  );
}
