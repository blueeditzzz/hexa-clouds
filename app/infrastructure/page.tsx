import AuthGate from '@/components/AuthGate';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Check, Cloud, Cpu, Globe2, HardDrive, Server, ShieldCheck, Zap } from 'lucide-react';
import FinalCTA from '@/components/FinalCTA';
import InfraExplorer from '@/components/InfraExplorer';
import Magnetic from '@/components/Magnetic';
import SectionHeading from '@/components/SectionHeading';

export const metadata: Metadata = {
  title: 'Infrastructure',
  description:
    'Explore HexaClouds bare-metal clusters: AMD Ryzen 9 9950X, Intel Xeon Platinum, Gen4 NVMe RAID-10, 1.2 Tbps Anycast DDoS protection and Cloudflare Magic Transit.',
  alternates: { canonical: '/infrastructure' },
};

const clusters = [
  {
    code: 'DEL-01',
    state: 'Published online',
    name: 'Delhi Core Cluster',
    location: 'Delhi, India',
    processor: 'AMD Ryzen 9 9950X',
    specs: ['16C/32T up to 5.7 GHz', 'DDR5 ECC memory', 'Gen4 NVMe RAID-10', 'Cloudflare Magic Transit'],
    description: 'Flagship India compute node engineered for ultra-low latency Delhi Ryzen VPS, Minecraft Performance series and Bot Hosting.',
    note: 'DDoS mitigation active',
    accent: 'cyan',
  },
  {
    code: 'IN-XEON-01',
    state: 'Published online',
    name: 'India Budget Node',
    location: 'Delhi / Mumbai, India',
    processor: 'Intel Xeon Platinum',
    specs: ['High-density multi-core', 'NVMe SSD array', '1 Gbps DDoS protection', 'Dedicated IPv4 on VPS'],
    description: 'Cost-optimized compute node powering HexaClouds Budget Minecraft plans and Cheap VPS tiers with dedicated IPv4.',
    note: 'DDoS mitigation active',
    accent: 'blue',
  },
  {
    code: 'SG-01',
    state: 'Listed in status snapshot',
    name: 'Singapore Edge Node',
    location: 'Singapore',
    processor: 'AMD Ryzen 9 7950X',
    specs: ['Ryzen 9 7950X compute', '48/150 slots published', '42 ms published latency', 'Online in status snapshot'],
    description: 'Global edge region for players and services outside India. Values come from the published network status snapshot.',
    note: 'Global edge · snapshot values',
    accent: 'violet',
  },
];

const stack = [
  { icon: Cpu, title: 'Compute', text: 'Ryzen 9 9950X / 7950X and Intel Xeon Platinum nodes.' },
  { icon: HardDrive, title: 'Storage', text: 'Gen4 NVMe RAID-10 on the flagship Delhi cluster.' },
  { icon: ShieldCheck, title: 'Protection', text: '1.2 Tbps Anycast DDoS protection with Cloudflare Magic Transit.' },
  { icon: Zap, title: 'Provisioning', text: 'Automated Pterodactyl setup after payment verification.' },
  { icon: Cloud, title: 'Edge', text: 'Cloudflare network protection and low-latency India routing.' },
  { icon: Globe2, title: 'Regions', text: 'Delhi, Mumbai and Singapore in the published status snapshot.' },
];

export default async function InfrastructurePage() {
  return (
    <AuthGate next="/infrastructure">
      <>
      <section className="page-head" data-atmosphere="infra">
        <div className="page-head-grid" aria-hidden="true" />
        <div className="container page-head-inner">
          <p className="eyebrow">
            <span className="overline-mark" aria-hidden="true" /> ENTERPRISE BARE-METAL NETWORK
          </p>
          <h1 className="page-title">
            HexaClouds
            <br />
            <span className="text-accent">Infrastructure.</span>
          </h1>
          <p className="page-lede">
            Explore the bare-metal clusters, processors, NVMe storage arrays and published hardware configuration behind HexaClouds across Delhi, Mumbai and Singapore.
          </p>
          <div className="page-head-actions">
            <Magnetic href="/plans" className="btn-primary">
              Deploy on this hardware <ArrowRight size={16} aria-hidden="true" />
            </Magnetic>
            <Magnetic href="/status" className="btn-secondary">
              View network status
            </Magnetic>
          </div>
        </div>
      </section>

      <section className="section infra-page-section" aria-labelledby="infra-explorer-title">
        <div className="container">
          <SectionHeading
            eyebrow="INTERACTIVE INFRASTRUCTURE"
            title={
              <span id="infra-explorer-title">
                Inspect the stack. <span className="text-accent">Component by component.</span>
              </span>
            }
            description="Select a hotspot on the server rig or a component tab. Every specification here comes from the published HexaClouds catalog and status snapshot."
          />
          <InfraExplorer />
        </div>
      </section>

      <section className="section infra-clusters" data-atmosphere="infra" aria-labelledby="clusters-title">
        <div className="container">
          <SectionHeading
            eyebrow="BARE-METAL CLUSTERS"
            title={
              <span id="clusters-title">
                Built on real metal. <span className="text-accent">Located close to players.</span>
              </span>
            }
            description="Published node details from the HexaClouds infrastructure and status pages."
          />
          <div className="cluster-grid">
            {clusters.map((cluster, index) => (
              <article className={`cluster-card cluster-${cluster.accent}`} key={cluster.code} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
                <div className="cluster-head">
                  <span className="cluster-code">{cluster.code}</span>
                  <span className="cluster-state">
                    <i aria-hidden="true" /> {cluster.state}
                  </span>
                </div>
                <h3>{cluster.name}</h3>
                <p className="cluster-location">{cluster.location}</p>
                <p className="cluster-processor">
                  <Cpu size={16} aria-hidden="true" /> {cluster.processor}
                </p>
                <p className="cluster-description">{cluster.description}</p>
                <ul className="cluster-specs">
                  {cluster.specs.map((spec) => (
                    <li key={spec}>
                      <Check size={13} aria-hidden="true" /> {spec}
                    </li>
                  ))}
                </ul>
                <p className="cluster-note">
                  <span className="signal-dot" aria-hidden="true" /> {cluster.note}
                </p>
              </article>
            ))}
          </div>
          <p className="infra-source-note">
            Snapshot values are static. See the{' '}
            <Link href="/status">status snapshot page</Link>{' '}for the latest published values.
          </p>
        </div>
      </section>

      <section className="section infra-stack" data-atmosphere="infra" aria-labelledby="stack-title">
        <div className="container">
          <SectionHeading
            eyebrow="THE FULL STACK"
            title={
              <span id="stack-title">
                Six systems. <span className="text-accent">One hosting experience.</span>
              </span>
            }
            description="The verified technology behind game servers, VPS instances and bot workloads."
          />
          <div className="stack-grid">
            {stack.map((item, index) => {
              const Icon = item.icon;
              return (
                <div className="stack-card" key={item.title} data-reveal style={{ transitionDelay: `${index * 50}ms` }}>
                  <span className="stack-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="stack-index">0{index + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              );
            })}
          </div>
          <div className="stack-callout" data-reveal>
            <span className="stack-callout-icon" aria-hidden="true">
              <Server size={20} />
            </span>
            <p>
              <strong>Game Panel:</strong> panel.hexaclouds.fun · <strong>Provisioning:</strong> Pterodactyl · <strong>Panel API state in snapshot:</strong> Standby / Awaiting Key
            </p>
            <Link href="/status" className="text-link">
              View status snapshot <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
    </AuthGate>
  );
}
