import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

export default function NotFound() {
  return (
    <section className="not-found" data-atmosphere="final">
      <div className="not-found-grid" aria-hidden="true" />
      <div className="container not-found-inner">
        <BrandMark size={72} />
        <p className="eyebrow">SIGNAL LOST // 404</p>
        <h1>
          This node does not
          <br />
          <span className="text-accent">exist in our network.</span>
        </h1>
        <p>The page may have moved, or the address may be wrong. Return to base and pick a route.</p>
        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary">
            <span className="btn-label">
              <ArrowLeft size={16} aria-hidden="true" /> Back to home
            </span>
          </Link>
          <Link href="/plans" className="btn btn-secondary">
            <span className="btn-label">
              <Compass size={16} aria-hidden="true" /> Explore plans
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
