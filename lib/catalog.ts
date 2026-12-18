export const OFFICIAL_DISCORD_INVITE = 'https://discord.gg/YfKjgFhqHE';

export type CategoryKey = 'MINECRAFT' | 'VPS' | 'DISCORD_BOT' | 'DEVELOPMENT' | 'EXTRAS';

export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export interface CategoryConfig {
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
  icon: string;
  visible: boolean;
}

export interface CatalogPlan {
  imageUrl?: string;
  hidden?: boolean;
  id: string;
  name: string;
  slug: string;
  category: CategoryKey;
  subCategory: string;
  tagline: string;
  description: string;
  badge: string;
  priceUnit: string;
  isFreeReward: boolean;
  requiredInvites: number | null;
  monthlyPrice: number;
  quarterlyPrice: number;
  yearlyPrice: number;
  ramMb: number;
  cpuPercent: number;
  diskMb: number;
  backups: number;
  features: string[];
  isFeatured: boolean;
  sortOrder: number;
  metadataJson?: Record<string, unknown>;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  metric: string;
  icon: string;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  serverName: string;
  quote: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface Settings {
  brandName: string;
  brandTagline: string;
  supportEmail: string;
  appUrl: string;
  panelUrl: string;
  discordUrl: string;
  companyLegalName: string;
  companyAddress: string;
  footerText: string;
  footerCopyright: string;
  currencySymbol: string;
  currencyCode: string;
  contactResponseSla: string;
  contactHours: string;
  heroBadgeText: string;
  heroTitle: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
  pricingHeadline: string;
  pricingSubheadline: string;
  featuresHeadline: string;
  featuresSubheadline: string;
  locationsHeadline: string;
  locationsSubheadline: string;
  testimonialsHeadline: string;
  testimonialsSubheadline: string;
  faqsHeadline: string;
  faqsSubheadline: string;
  ctaBannerHeadline: string;
  ctaBannerSubheadline: string;
  ctaBannerButtonText: string;
  ctaBannerButtonLink: string;
  aboutTitle: string;
  aboutTagline: string;
  aboutIntro: string;
  aboutPillars: { id: string; title: string; description: string; icon: string }[];
  termsTitle: string;
  termsItems: string[];
  scamPolicyTitle: string;
  scamPolicySubtitle: string;
  scamPolicyItems: string[];
  statsBar: { label: string; value: string; sublabel: string; icon: string }[];
  categoryConfigs: Record<CategoryKey, CategoryConfig>;
  features: FeatureItem[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  termsContent: string;
  privacyContent: string;
  refundContent: string;
  gstPercent: number;
  quarterlyDiscountPct: number;
  yearlyDiscountPct: number;
}

export const CATEGORY_ORDER: CategoryKey[] = ['MINECRAFT', 'VPS', 'DISCORD_BOT', 'DEVELOPMENT', 'EXTRAS'];

export const SUBCATEGORY_META: Record<string, { key: string; label: string; subtitle: string }[]> = {
  MINECRAFT: [
    {
      key: 'BUDGET',
      label: 'Budget Plans',
      subtitle: 'Powered by Intel Xeon Platinum · Best for friends, testing and small survival worlds · 1 Gbps DDoS protected',
    },
    {
      key: 'PERFORMANCE',
      label: 'Performance Hosting',
      subtitle: 'High-clock AMD Ryzen performance · Java & Bedrock · Modpack ready · NVMe storage',
    },
    {
      key: 'FREE_REWARD',
      label: 'Free Hosting (Invite Rewards)',
      subtitle: 'Earn valid Discord invites and claim your reward tier through an official support ticket',
    },
  ],
  VPS: [
    {
      key: 'CHEAP_VPS',
      label: 'Cheap VPS',
      subtitle: 'Delhi, India · Intel Xeon Platinum · Dedicated IPv4 · Cloudflare Magic Transit',
    },
    {
      key: 'RYZEN_VPS',
      label: 'Ryzen 9 VPS',
      subtitle: 'Delhi, India · High-clock AMD Ryzen 9 9950X · NVMe storage · Full root access',
    },
  ],
  DISCORD_BOT: [{ key: 'BOT', label: 'Bot & App Hosting', subtitle: 'Always-online DDR5 NVMe containers for Discord bots, APIs and persistent scripts' }],
  DEVELOPMENT: [
    {
      key: 'DISCORD_DEV',
      label: 'Discord Development',
      subtitle: 'Done-for-you Discord server architecture, moderation templates and uptime-optimized setups',
    },
    {
      key: 'MINECRAFT_DEV',
      label: 'Minecraft Development',
      subtitle: 'Custom setups, plugins, builds, optimization and resource packs with Discord support',
    },
  ],
  EXTRAS: [
    { key: 'ADDONS', label: 'Server Add-Ons', subtitle: 'Instant upgrades for ports, backups and IPv4 addresses' },
    { key: 'DOMAINS', label: 'Domains', subtitle: 'One-year domain registrations with full DNS and SRV record support' },
    { key: 'PAID_SETUP', label: 'Paid Setup', subtitle: 'Hands-on Minecraft setup packages, ready to play' },
  ],
};

export const RECURRING_CATEGORIES: CategoryKey[] = ['MINECRAFT', 'VPS', 'DISCORD_BOT'];

export function hasCyclePricing(plan: CatalogPlan): boolean {
  return plan.category !== 'EXTRAS' && plan.category !== 'DEVELOPMENT' && !plan.isFreeReward;
}

export function priceForCycle(plan: CatalogPlan, cycle: BillingCycle): number {
  if (!hasCyclePricing(plan)) return plan.monthlyPrice;
  if (cycle === 'QUARTERLY') return plan.quarterlyPrice;
  if (cycle === 'YEARLY') return plan.yearlyPrice;
  return plan.monthlyPrice;
}

export function priceSuffix(plan: CatalogPlan, cycle: BillingCycle): string {
  if (plan.isFreeReward) return '';
  if (!hasCyclePricing(plan)) {
    if (plan.priceUnit === '/mo') return '/mo';
    if (plan.priceUnit === '/yr') return '/yr';
    return 'one-time';
  }
  if (cycle === 'QUARTERLY') return '/quarter';
  if (cycle === 'YEARLY') return '/year';
  return '/mo';
}

export function orderCycle(plan: CatalogPlan, cycle: BillingCycle): BillingCycle {
  return hasCyclePricing(plan) ? cycle : 'MONTHLY';
}

export function cpuLabel(cpuPercent: number): string {
  if (cpuPercent > 0 && cpuPercent % 100 === 0) {
    return `${cpuPercent / 100} vCPU`;
  }
  return `${cpuPercent}% CPU`;
}

export function formatRupees(paise: number, symbol = '₹'): string {
  const value = paise / 100;
  return `${symbol}${value.toLocaleString('en-IN', { maximumFractionDigits: value % 1 === 0 ? 0 : 2 })}`;
}

export function actionLabel(plan: CatalogPlan): string {
  if (plan.category === 'DEVELOPMENT' || plan.subCategory === 'PAID_SETUP') return 'Order Setup';
  if (plan.category === 'EXTRAS' && plan.subCategory === 'DOMAINS') return 'Register Domain';
  return 'Deploy Now';
}

export const STATUS_SNAPSHOT = {
  source: 'Published HexaClouds status snapshot',
  note: 'These values are a static snapshot of the published status page. They are not live telemetry.',
  services: [
    { name: 'Client Portal & Billing Gateway', detail: 'Razorpay & Auth Core', state: 'Operational' },
    { name: 'Pterodactyl Game Panel API', detail: 'panel.hexaclouds.fun', state: 'Standby / Awaiting Key' },
  ],
  nodes: [
    {
      country: 'IN',
      name: 'Delhi IN-01',
      processor: 'AMD Ryzen 9 9950X',
      location: 'Delhi, India',
      slotsUsed: 74,
      slotsTotal: 250,
      latencyMs: 12,
      state: 'Online',
    },
    {
      country: 'IN',
      name: 'Mumbai IN-01',
      processor: 'Intel Xeon Platinum',
      location: 'Mumbai, India',
      slotsUsed: 64,
      slotsTotal: 200,
      latencyMs: 16,
      state: 'Online',
    },
    {
      country: 'SG',
      name: 'Singapore SG-01',
      processor: 'AMD Ryzen 9 7950X',
      location: 'Singapore',
      slotsUsed: 48,
      slotsTotal: 150,
      latencyMs: 42,
      state: 'Online',
    },
  ],
};

export interface InfraComponent {
  id: string;
  index: string;
  label: string;
  title: string;
  summary: string;
  specs: { label: string; value: string }[];
  note: string;
}

export const INFRA_COMPONENTS: InfraComponent[] = [
  {
    id: 'compute',
    index: '01',
    label: 'Compute',
    title: 'High-clock silicon, tuned for single-thread speed.',
    summary:
      'Delhi Core Cluster (DEL-01) runs the AMD Ryzen 9 9950X with 16 cores and 32 threads up to 5.7 GHz, DDR5 ECC memory and Gen4 NVMe RAID-10. Singapore SG-01 uses the AMD Ryzen 9 7950X. Budget workloads run on Intel Xeon Platinum nodes.',
    specs: [
      { label: 'Flagship India node', value: 'AMD Ryzen 9 9950X' },
      { label: 'Cores / threads', value: '16C / 32T · up to 5.7 GHz' },
      { label: 'Memory', value: 'DDR5 ECC' },
      { label: 'Budget node', value: 'Intel Xeon Platinum' },
    ],
    note: 'Existing HexaClouds materials also reference the Ryzen 9 7950X for global edge and game workloads.',
  },
  {
    id: 'storage',
    index: '02',
    label: 'Storage',
    title: 'Gen4 NVMe RAID-10. No spinning disks in the hot path.',
    summary:
      'High-speed NVMe SSD arrays deliver fast world loading, low-latency database I/O and quick backups. The Delhi Core Cluster uses a Gen4 NVMe RAID-10 array; the India Budget node uses an NVMe SSD array.',
    specs: [
      { label: 'Flagship array', value: 'Gen4 NVMe RAID-10' },
      { label: 'Budget node', value: 'NVMe SSD array' },
      { label: 'Backups', value: '2 automated backups on Budget plans' },
      { label: 'Performance tier', value: 'Up to 5 automated backups on Performance plans' },
    ],
    note: 'Storage sizes differ by plan. Each catalog card shows the exact NVMe allocation for that tier.',
  },
  {
    id: 'network',
    index: '03',
    label: 'Network',
    title: '1.2 Tbps Anycast DDoS protection at the edge.',
    summary:
      'Cloudflare Magic Transit and multi-layer game filtering keep servers shielded from volumetric and L7 attacks. An inline L3/L4/L7 game filter drops hostile traffic before it reaches your server.',
    specs: [
      { label: 'Anycast mitigation', value: '1.2 Tbps' },
      { label: 'Edge shield', value: 'Cloudflare Magic Transit' },
      { label: 'Game filtering', value: 'Multi-layer · inline L3/L4/L7' },
      { label: 'Budget node', value: '1 Gbps DDoS protected' },
    ],
    note: 'Protection is included on hosting plans. Ryzen VPS instances can add a dedicated IPv4 for ₹199.',
  },
  {
    id: 'panel',
    index: '04',
    label: 'Panel',
    title: 'Instant Pterodactyl provisioning.',
    summary:
      'After Razorpay verifies payment, automated provisioning allocates ports, configures your runtime and boots your Pterodactyl panel in seconds. The game panel lives at panel.hexaclouds.fun.',
    specs: [
      { label: 'Panel', value: 'panel.hexaclouds.fun' },
      { label: 'Provisioning', value: 'Automated · instant' },
      { label: 'Payments', value: 'Razorpay · UPI and card' },
      { label: 'Snapshot state', value: 'Panel API listed as Standby / Awaiting Key' },
    ],
    note: 'The published status snapshot lists the panel API as “Standby / Awaiting Key”. Panel availability depends on the live service.',
  },
  {
    id: 'edge',
    index: '05',
    label: 'Edge',
    title: 'India and global edge. Deploy close to your players.',
    summary:
      'The published network status lists compute regions in Delhi, Mumbai and Singapore. Low-latency India and global routing is backed by Cloudflare Magic Transit.',
    specs: [
      { label: 'India', value: 'Delhi (IN-01) · Mumbai (IN-01)' },
      { label: 'Global', value: 'Singapore (SG-01)' },
      { label: 'Routing', value: 'Low-latency India and global edge' },
      { label: 'Target', value: '99.9% uptime SLA' },
    ],
    note: 'Node availability and latency change over time. The status page shows the latest values published by the live service.',
  },
];
