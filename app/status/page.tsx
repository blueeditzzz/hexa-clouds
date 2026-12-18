import AuthGate from '@/components/AuthGate';
import type { Metadata } from 'next';
import FinalCTA from '@/components/FinalCTA';
import StatusBoard from '@/components/StatusBoard';

export const metadata: Metadata = {
  title: 'Network Status',
  description:
    'Published HexaClouds infrastructure snapshot: game panel API health, core services, compute regions and node configuration in Delhi, Mumbai and Singapore.',
  alternates: { canonical: '/status' },
};

export default async function StatusPage() {
  return (
    <AuthGate next="/status">
      <>
      <section className="page-head page-head-compact" data-atmosphere="status">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> NETWORK OPERATIONS
          </p>
          <h1 className="page-title">
            Network status,
            <br />
            <span className="text-accent">without the guesswork.</span>
          </h1>
          <p className="page-lede">
            A readable snapshot of game panel API health, active compute regions and published capacity. Static values are labelled clearly, so you always know what is published and what it covers.
          </p>
        </div>
      </section>
      <StatusBoard />
      <FinalCTA />
    </>
    </AuthGate>
  );
}
