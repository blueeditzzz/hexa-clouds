import Link from 'next/link';
import { ArrowUpRight, Cpu, Gamepad2, HardDrive, Network, Server, ShieldCheck } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { PHOTOS } from '@/lib/photos';
import { getRuntimeSite } from '@/lib/content';

function credit(slug: string) {
  const p = PHOTOS[slug];
  if (!p) return null;
  return (
    <a className="photo-credit" href={p.page} target="_blank" rel="noopener noreferrer">
      Photo: {p.author} · {p.license}
    </a>
  );
}

export default async function HostingWorlds() {
  const site = await getRuntimeSite();
  const { content } = site;
  const game = PHOTOS['gaming-setup'];
  const vps = PHOTOS['server-racks'];
  const band = [PHOTOS['network-aisle'], PHOTOS['server-hardware'], PHOTOS['fiber-optics']].filter(Boolean);

  return (
    <section className="section worlds" data-atmosphere="plans" aria-labelledby="worlds-title">
      <div className="container">
        <SectionHeading
          eyebrow="TWO WORLDS. ONE NETWORK."
          title={
            <span id="worlds-title">
              Choose your <span className="text-accent">battleground.</span>
            </span>
          }
          description="Game worlds for players and communities. Virtual servers for apps, bots and production workloads. Both run on the same HexaClouds metal."
        />

        <div className="world-grid">
          <article className="world-card world-card-game" data-reveal>
            <div className="world-photo">
              {game && <img src={game.file} alt="Gaming PC set up for multiplayer sessions with an illuminated tower and monitor" loading="lazy" decoding="async" width={1600} height={1066} />}
              <span className="world-shade" aria-hidden="true" />
              <span className="world-tag">
                <Gamepad2 size={15} aria-hidden="true" /> GAME HOSTING
              </span>
              {credit('gaming-setup')}
            </div>
            <div className="world-body">
              <p className="eyebrow">{content.gameHostingEyebrow}</p>
              <h3>{content.gameHostingTitle}</h3>
              <p>{content.gameHostingLede}</p>
              <ul className="world-list">
                <li><Cpu size={15} aria-hidden="true" /> Ryzen 9 performance series &amp; Xeon Platinum budget nodes</li>
                <li><ShieldCheck size={15} aria-hidden="true" /> 1 Gbps DDoS protection on every game plan</li>
                <li><HardDrive size={15} aria-hidden="true" /> NVMe storage with automated backups</li>
              </ul>
              <div className="world-actions">
                <Link href="/game-hosting" className="btn btn-primary">
                  <span className="btn-label">Explore Game Hosting <ArrowUpRight size={15} aria-hidden="true" /></span>
                </Link>
                <Link href="/plans" className="text-link">
                  Compare Minecraft plans
                </Link>
              </div>
            </div>
          </article>

          <article className="world-card world-card-vps" data-reveal>
            <div className="world-photo">
              {vps && <img src={vps.file} alt="Rows of server racks inside a data centre corridor" loading="lazy" decoding="async" width={1600} height={1068} />}
              <span className="world-shade" aria-hidden="true" />
              <span className="world-tag">
                <Server size={15} aria-hidden="true" /> VPS HOSTING
              </span>
              {credit('server-racks')}
            </div>
            <div className="world-body">
              <p className="eyebrow">{content.vpsHostingEyebrow}</p>
              <h3>{content.vpsHostingTitle}</h3>
              <p>{content.vpsHostingLede}</p>
              <ul className="world-list">
                <li><Cpu size={15} aria-hidden="true" /> Intel Xeon Platinum &amp; AMD Ryzen 9 9950X in Delhi</li>
                <li><Network size={15} aria-hidden="true" /> Cloudflare Magic Transit &amp; root access</li>
                <li><HardDrive size={15} aria-hidden="true" /> NVMe storage with dedicated IPv4 options</li>
              </ul>
              <div className="world-actions">
                <Link href="/vps-hosting" className="btn btn-primary">
                  <span className="btn-label">Explore VPS Hosting <ArrowUpRight size={15} aria-hidden="true" /></span>
                </Link>
                <Link href="/infrastructure" className="text-link">
                  Inspect the hardware
                </Link>
              </div>
            </div>
          </article>
        </div>

        <div className="photo-band" data-reveal>
          {band.map((photo, index) => (
            <figure className="photo-band-item" key={photo.slug}>
              <img
                src={photo.file}
                alt={
                  photo.slug === 'network-aisle'
                    ? 'Front view of a data centre network aisle with cabling'
                    : photo.slug === 'server-hardware'
                      ? 'Rack-mounted servers with drive bays and cabling'
                      : 'Fiber optic cables prepared for network installation'
                }
                loading="lazy"
                decoding="async"
                width={1600}
                height={1066}
              />
              <figcaption>
                <span className="photo-band-index">0{index + 1}</span>
                <span>{['EDGE NETWORK', 'RACK COMPUTE', 'FIBER BACKBONE'][index]}</span>
                {credit(photo.slug)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
