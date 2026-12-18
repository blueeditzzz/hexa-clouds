import 'server-only';
import plansJson from '@/data/plans.json';
import baseSettingsJson from '@/data/settings.json';
import { readStore, DEFAULT_CONTENT, DEFAULT_THEME, type ImageRecord, type ThemeConfig, type Announcement } from '@/lib/db';
import {
  CATEGORY_ORDER,
  OFFICIAL_DISCORD_INVITE,
  type CatalogPlan,
  type CategoryKey,
  type FaqItem,
  type Settings,
} from '@/lib/catalog';

const BASE_SETTINGS = baseSettingsJson as unknown as Settings;
const BASE_PLANS = plansJson as unknown as (CatalogPlan & Record<string, unknown>)[];
const CATEGORY_KEYS: CategoryKey[] = ['MINECRAFT', 'VPS', 'DISCORD_BOT', 'DEVELOPMENT', 'EXTRAS'];

export const EDITABLE_PLAN_FIELDS = [
  'name',
  'tagline',
  'description',
  'badge',
  'category',
  'subCategory',
  'monthlyPrice',
  'quarterlyPrice',
  'yearlyPrice',
  'ramMb',
  'cpuPercent',
  'diskMb',
  'backups',
  'features',
  'isFeatured',
  'sortOrder',
  'imageUrl',
  'hidden',
  'priceUnit',
] as const;

export function isValidDiscordUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  return /^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]{2,64}$/.test(url.trim());
}

export function buildPlans(store: Awaited<ReturnType<typeof readStore>>): CatalogPlan[] {
  const deleted = new Set(store.deletedPlans);
  const result: CatalogPlan[] = [];
  for (const base of BASE_PLANS) {
    if (base.isActive === false) continue;
    if (deleted.has(base.id)) continue;
    const override = store.planOverrides[base.id] || {};
    const merged: CatalogPlan & { hidden?: boolean; imageUrl?: string } = { ...(base as unknown as CatalogPlan), ...override } as CatalogPlan;
    if (merged.hidden) continue;
    result.push(merged);
  }
  for (const custom of store.customPlans) {
    if (deleted.has(custom.id)) continue;
    const override = store.planOverrides[custom.id] || {};
    const merged = { ...custom, ...override } as CatalogPlan & { hidden?: boolean };
    if (merged.hidden) continue;
    result.push(merged);
  }
  return result.sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
}

export function sanitizePlanPatch(patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of EDITABLE_PLAN_FIELDS) {
    if (!(key in patch)) continue;
    const value = patch[key];
    if (key === 'name' || key === 'tagline' || key === 'description' || key === 'badge' || key === 'priceUnit' || key === 'imageUrl') {
      out[key] = String(value ?? '').slice(0, key === 'description' ? 600 : 200);
    } else if (key === 'category') {
      if (CATEGORY_KEYS.includes(value as CategoryKey)) out[key] = value;
    } else if (key === 'subCategory') {
      out[key] = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_').slice(0, 40);
    } else if (key === 'features') {
      out[key] = Array.isArray(value) ? value.map((f) => String(f).slice(0, 180)).filter(Boolean).slice(0, 12) : [];
    } else if (key === 'isFeatured' || key === 'hidden') {
      out[key] = Boolean(value);
    } else {
      const num = Number(value);
      if (Number.isFinite(num) && num >= 0) out[key] = Math.round(num);
    }
  }
  return out;
}

export function validateCustomPlan(input: Record<string, unknown>): { error?: string; plan?: CatalogPlan } {
  const name = String(input.name || '').trim().slice(0, 80);
  const slug = String(input.slug || name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const category = input.category as CategoryKey;
  if (!name) return { error: 'Plan name is required.' };
  if (!slug) return { error: 'Plan slug is required.' };
  if (!CATEGORY_KEYS.includes(category)) return { error: 'Choose a valid category.' };
  const monthlyPrice = Math.max(0, Math.round(Number(input.monthlyPrice) || 0));
  const hasCycle = category === 'MINECRAFT' || category === 'VPS' || category === 'DISCORD_BOT';
  const plan: CatalogPlan = {
    id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    slug,
    category,
    subCategory: String(input.subCategory || 'CUSTOM').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') || 'CUSTOM',
    tagline: String(input.tagline || '').slice(0, 200),
    description: String(input.description || '').slice(0, 600),
    badge: String(input.badge || '').slice(0, 60),
    priceUnit: String(input.priceUnit || '/mo').slice(0, 12),
    isFreeReward: false,
    requiredInvites: null,
    monthlyPrice,
    quarterlyPrice: hasCycle ? Math.round(Number(input.quarterlyPrice) || monthlyPrice * 3) : monthlyPrice,
    yearlyPrice: hasCycle ? Math.round(Number(input.yearlyPrice) || monthlyPrice * 12) : monthlyPrice,
    ramMb: Math.max(0, Math.round(Number(input.ramMb) || 0)),
    cpuPercent: Math.max(0, Math.round(Number(input.cpuPercent) || 0)),
    diskMb: Math.max(0, Math.round(Number(input.diskMb) || 0)),
    backups: Math.max(0, Math.round(Number(input.backups) || 0)),
    features: Array.isArray(input.features)
      ? input.features.map((f) => String(f).slice(0, 180)).filter(Boolean).slice(0, 12)
      : String(input.features || '')
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 12),
    isFeatured: Boolean(input.isFeatured),
    sortOrder: Math.max(0, Math.round(Number(input.sortOrder) || 999)),
    imageUrl: String(input.imageUrl || '').slice(0, 300),
  };
  return { plan };
}

export interface RuntimeSite {
  settings: Settings;
  plans: CatalogPlan[];
  faqs: FaqItem[];
  announcements: Announcement[];
  theme: ThemeConfig;
  content: Record<string, string>;
  heroLines: string[];
  images: ImageRecord[];
  discordUrl: string;
  officialInviteCode: string;
}

export async function getRuntimeSite(): Promise<RuntimeSite> {
  const store = await readStore();
  const mergedSettings = { ...BASE_SETTINGS, ...store.settings } as Settings;
  // Keep category config visibility editable without damaging the base structure.
  mergedSettings.categoryConfigs = { ...BASE_SETTINGS.categoryConfigs, ...(store.settings.categoryConfigs as Settings['categoryConfigs'] | undefined) };
  mergedSettings.features = (store.settings.features as Settings['features'] | undefined) || BASE_SETTINGS.features;
  mergedSettings.testimonials = BASE_SETTINGS.testimonials;
  const discordUrl = isValidDiscordUrl(mergedSettings.discordUrl) ? mergedSettings.discordUrl.trim() : OFFICIAL_DISCORD_INVITE;
  mergedSettings.discordUrl = discordUrl;
  const content = { ...DEFAULT_CONTENT, ...store.content };
  if (store.settings.footerText) content.footerText = String(store.settings.footerText);
  const heroLines = (content.heroTitleLines || DEFAULT_CONTENT.heroTitleLines)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
  const faqs = store.faqs && store.faqs.length ? store.faqs : BASE_SETTINGS.faqs;
  const plans = buildPlans(store);
  const theme = { ...DEFAULT_THEME, ...store.theme };
  return {
    settings: mergedSettings,
    plans,
    faqs,
    announcements: store.announcements.filter((a) => a.published),
    theme,
    content,
    heroLines: heroLines.length ? heroLines : ['YOUR', 'INFRASTRUCTURE.', 'YOUR RULES.', 'YOUR UNIVERSE.'],
    images: store.images,
    discordUrl,
    officialInviteCode: discordUrl.replace(/^https:\/\/(discord\.gg|discord\.com\/invite)\//, ''),
  };
}

export const PUBLIC_SETTING_KEYS = [
  'discordUrl',
  'supportEmail',
  'panelUrl',
  'footerText',
  'footerCopyright',
  'companyLegalName',
  'companyAddress',
  'contactResponseSla',
  'contactHours',
  'pricingSubheadline',
  'pricingHeadline',
  'featuresHeadline',
  'featuresSubheadline',
  'faqsHeadline',
  'faqsSubheadline',
  'aboutTitle',
  'aboutTagline',
  'aboutIntro',
  'ctaBannerHeadline',
  'ctaBannerSubheadline',
  'ctaBannerButtonText',
  'heroBadgeText',
  'brandTagline',
] as const;

export const PUBLIC_CONTENT_KEYS = [
  'heroTitleLines',
  'heroSummary',
  'heroPrimaryCta',
  'heroSecondaryCta',
  'gameHostingEyebrow',
  'gameHostingTitle',
  'gameHostingLede',
  'vpsHostingEyebrow',
  'vpsHostingTitle',
  'vpsHostingLede',
] as const;

export function categoryCounts(plans: CatalogPlan[]): { category: CategoryKey; label: string; count: number }[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: BASE_SETTINGS.categoryConfigs[category]?.label || category,
    count: plans.filter((p) => p.category === category).length,
  }));
}

export function publicCatalogProps(site: RuntimeSite) {
  return {
    plans: site.plans,
    categoryConfigs: site.settings.categoryConfigs,
    currencySymbol: site.settings.currencySymbol,
    quarterlyDiscountPct: site.settings.quarterlyDiscountPct,
    yearlyDiscountPct: site.settings.yearlyDiscountPct,
    discordUrl: site.discordUrl,
  };
}
