import { ArrowRight, MessageCircle } from 'lucide-react';
import Magnetic from '@/components/Magnetic';
import { BrandMark } from '@/components/BrandMark';
import { getRuntimeSite } from '@/lib/content';

export default async function FinalCTA() {
  const site = await getRuntimeSite();
  return (
    <section className="final-cta" data-atmosphere="final" aria-labelledby="final-title">
      <div className="final-scene" aria-hidden="true">
        <div className="final-beam final-beam-a" />
        <div className="final-beam final-beam-b" />
        <div className="final-horizon" />
        <div className="final-grid" />
        <div className="final-arch">
          <span className="final-arch-ring final-arch-ring-1" />
          <span className="final-arch-ring final-arch-ring-2" />
          <span className="final-arch-ring final-arch-ring-3" />
          <div className="final-monolith final-monolith-l">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="final-monolith final-monolith-c">
            <span className="final-crown">
              <BrandMark size={46} />
            </span>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="final-monolith final-monolith-r">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>
      <div className="final-vignette" aria-hidden="true" />

      <div className="container final-content" data-reveal>
        <p className="eyebrow final-eyebrow">
          <span className="overline-mark" aria-hidden="true" /> THE NEXT GENERATION
        </p>
        <h2 id="final-title" className="final-title">
          THE NEXT GENERATION
          <br />
          <span>STARTS HERE.</span>
        </h2>
        <p className="final-slogan">
          YOUR SERVER. <span>YOUR WORLD.</span> <strong>YOUR HEXACLOUDS.</strong>
        </p>
        <div className="final-ctas">
          <Magnetic href="/plans" className="btn-primary btn-lg">
            EXPLORE PLANS <ArrowRight size={18} aria-hidden="true" />
          </Magnetic>
          <Magnetic href={site.discordUrl} external className="btn-secondary btn-lg">
            <MessageCircle size={17} aria-hidden="true" /> JOIN DISCORD
          </Magnetic>
        </div>
        <p className="final-micro">
          Official Discord ordering · Pterodactyl game panel · 24/7 Discord &amp; ticket support · discord.gg/{site.officialInviteCode}
        </p>
      </div>
      <div className="final-seam" aria-hidden="true" />
    </section>
  );
}
