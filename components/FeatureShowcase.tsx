import { ArrowRight, Check, Cpu, HardDrive, ShieldCheck, Terminal, Zap } from 'lucide-react';
import Link from 'next/link';
import SectionHeading from '@/components/SectionHeading';
import { getRuntimeSite } from '@/lib/content';

function SetupVisual() {
  return (
    <div className="fv fv-setup" aria-hidden="true">
      <div className="term">
        <div className="term-bar">
          <span className="term-dots">
            <i />
            <i />
            <i />
          </span>
          <span>root@hexaclouds:~/deploy</span>
          <em>ENCRYPTED</em>
        </div>
        <div className="term-body">
          <p>
            <b>$</b> hexa deploy --plan performance
          </p>
          <p className="term-dim">→ allocating node resources ... <span className="term-ok">OK</span></p>
          <p className="term-dim">→ attaching NVMe volume ... <span className="term-ok">OK</span></p>
          <p className="term-dim">→ allocating network ports ... <span className="term-ok">OK</span></p>
          <p className="term-dim">→ configuring runtime ... <span className="term-ok">OK</span></p>
          <p>
            <b>$</b> panel status <span className="term-cursor" />
          </p>
        </div>
      </div>
      <div className="deploy-rail">
        {['Order confirmed in Discord', 'Resources allocated', 'Panel booted'].map((label, index) => (
          <div className="deploy-node" key={label} style={{ animationDelay: `${index * 0.55}s` }}>
            <span className="deploy-node-dot">
              <Check size={11} />
            </span>
            <span>{label}</span>
            <em>0{index + 1}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

function NvmeVisual() {
  return (
    <div className="fv fv-nvme" aria-hidden="true">
      <div className="nvme-head">
        <span>
          <HardDrive size={15} /> STORAGE ARRAY
        </span>
        <em>GEN4 NVMe · RAID-10</em>
      </div>
      <div className="nvme-cells">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="nvme-cell" key={index} style={{ animationDelay: `${index * 0.11}s` }}>
            <span className="nvme-cell-bar" />
            <span className="nvme-cell-id">N{String(index + 1).padStart(2, '0')}</span>
            <i />
          </div>
        ))}
      </div>
      <div className="nvme-lanes">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="nvme-foot">
        <span>RAPID WORLD LOADING</span>
        <span>LOW-LATENCY I/O</span>
        <span>SNAPPY BACKUPS</span>
      </div>
    </div>
  );
}

function DdosVisual() {
  return (
    <div className="fv fv-ddos" aria-hidden="true">
      <div className="radar">
        <span className="radar-ring radar-ring-1" />
        <span className="radar-ring radar-ring-2" />
        <span className="radar-ring radar-ring-3" />
        <span className="radar-sweep" />
        <span className="radar-pulse radar-pulse-1" />
        <span className="radar-pulse radar-pulse-2" />
        <div className="radar-shield">
          <svg viewBox="0 0 120 132" className="radar-hex">
            <defs>
              <linearGradient id="ddos-shield-grad" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#b5f5ff" />
                <stop offset="0.5" stopColor="#38d9ff" />
                <stop offset="1" stopColor="#7f63ff" />
              </linearGradient>
            </defs>
            <path d="M60 4 112 33v52c0 24-24 37-52 43C32 122 8 109 8 85V33L60 4Z" fill="rgba(5,16,24,0.86)" stroke="url(#ddos-shield-grad)" strokeWidth="2" />
            <path d="M60 19 98 40v43c0 17-17 27-38 32-21-5-38-15-38-32V40l38-21Z" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <path d="m42 66 13 13 25-28" fill="none" stroke="url(#ddos-shield-grad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="radar-core-label">FILTERED</span>
        </div>
      </div>
      <div className="ddos-readouts">
        <div>
          <span>ANYCAST CAPACITY</span>
          <strong>1.2 Tbps</strong>
        </div>
        <div>
          <span>EDGE SHIELD</span>
          <strong>Cloudflare Magic Transit</strong>
        </div>
        <div>
          <span>GAME FILTERING</span>
          <strong>Multi-layer L3/L4/L7</strong>
        </div>
      </div>
    </div>
  );
}

function UptimeVisual() {
  return (
    <div className="fv fv-uptime" aria-hidden="true">
      <div className="uptime-head">
        <span>
          <span className="signal-dot" /> UPTIME TARGET
        </span>
        <strong>99.9% SLA</strong>
      </div>
      <div className="uptime-chart">
        <svg viewBox="0 0 560 190" preserveAspectRatio="none" role="presentation">
          <defs>
            <linearGradient id="uptime-line-grad" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#3bd6ff" stopOpacity="0.25" />
              <stop offset="0.5" stopColor="#71ecff" />
              <stop offset="1" stopColor="#9a7dff" />
            </linearGradient>
            <linearGradient id="uptime-fill-grad" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#46d9ff" stopOpacity="0.24" />
              <stop offset="1" stopColor="#46d9ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[38, 76, 114, 152].map((y) => (
            <line key={y} x1="0" x2="560" y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          ))}
          <path d="M0 112 H96 L112 112 L124 92 L136 112 H188 L204 112 L214 70 L226 112 H284 L298 112 L306 100 L316 112 H366 L380 112 L392 54 L404 112 H458 L470 112 L480 96 L490 112 H560 V190 H0 Z" fill="url(#uptime-fill-grad)" className="uptime-area" />
          <path d="M0 112 H96 L112 112 L124 92 L136 112 H188 L204 112 L214 70 L226 112 H284 L298 112 L306 100 L316 112 H366 L380 112 L392 54 L404 112 H458 L470 112 L480 96 L490 112 H560" fill="none" stroke="url(#uptime-line-grad)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" className="uptime-line" />
        </svg>
        <span className="uptime-ping" />
      </div>
      <div className="uptime-foot">
        <span><i className="signal-dot" /> Proactive node monitoring</span>
        <span>Automated health checks</span>
        <span>24/7 Discord &amp; ticket support</span>
      </div>
    </div>
  );
}

const VISUALS: Record<string, () => React.ReactElement> = {
  'feat-ptero': SetupVisual,
  'feat-nvme': NvmeVisual,
  'feat-ddos': DdosVisual,
  'feat-uptime': UptimeVisual,
};

const ICONS: Record<string, typeof Zap> = {
  'feat-ptero': Terminal,
  'feat-nvme': HardDrive,
  'feat-ddos': ShieldCheck,
  'feat-uptime': Cpu,
};

export default async function FeatureShowcase() {
  const site = await getRuntimeSite();
  const settings = site.settings;
  return (
    <section className="section features" id="features" data-atmosphere="infra" aria-labelledby="features-title">
      <div className="container">
        <SectionHeading
          eyebrow="SYSTEM ADVANTAGES"
          title={
            <span id="features-title">
              {'Built for '}
              <span className="text-accent">Zero-Lag</span>
              {' Workloads'}
            </span>
          }
          description={settings.featuresSubheadline}
        />

        <div className="feature-list">
          {settings.features.map((feature, index) => {
            const Visual = VISUALS[feature.id] || SetupVisual;
            const Icon = ICONS[feature.id] || Zap;
            return (
              <article className={`feature-panel feature-panel-${feature.id}`} key={feature.id} data-reveal>
                <div className="feature-copy">
                  <div className="feature-meta">
                    <span className="feature-index">0{index + 1}</span>
                    <span className="feature-metric">
                      <Icon size={14} aria-hidden="true" /> {feature.metric}
                    </span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <Link href="/plans" className="text-link">
                    See plans <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
                <div className="feature-visual">
                  <Visual />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
