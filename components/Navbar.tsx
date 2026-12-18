'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight, LayoutDashboard, Menu, MessageCircle, X } from 'lucide-react';
import { WordMark } from '@/components/BrandMark';

const links = [
  { href: '/plans', label: 'Hosting' },
  { href: '/game-hosting', label: 'Game Hosting' },
  { href: '/vps-hosting', label: 'VPS' },
  { href: '/infrastructure', label: 'Infrastructure' },
  { href: '/status', label: 'Network' },
  { href: '/about', label: 'About' },
];

export default function Navbar({ discordUrl }: { discordUrl: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav-inner">
        <Link href="/" className="nav-brand" aria-label="HexaClouds home">
          <WordMark />
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href} className={`nav-link ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Link href="/dashboard" className="nav-portal">
            <LayoutDashboard size={15} aria-hidden="true" />
            <span>Client Dashboard</span>
          </Link>
          <a href={discordUrl} className="nav-discord" target="_blank" rel="noopener noreferrer">
            <MessageCircle size={15} aria-hidden="true" />
            <span>Discord</span>
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="mobile-nav-links" aria-label="Mobile navigation">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} className="mobile-nav-link" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              <span className="mobile-nav-index">0{index + 1}</span>
              <span>{link.label}</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <div className="mobile-nav-ctas">
          <Link href="/dashboard" className="btn btn-secondary" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            <span className="btn-label">Client Dashboard</span>
          </Link>
          <a href={discordUrl} className="btn btn-primary" target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
            <span className="btn-label">Join Discord</span>
          </a>
        </div>
        <p className="mobile-nav-foot">Delhi · Mumbai · Singapore — India &amp; global edge.</p>
      </div>
    </header>
  );
}
