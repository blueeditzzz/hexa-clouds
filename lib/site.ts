import plansJson from '@/data/plans.json';
import settingsJson from '@/data/settings.json';
import type { CatalogPlan, CategoryKey, Settings } from '@/lib/catalog';

/** Static base data. Runtime values (admin edits) are read through lib/content.ts. */
export const settings = settingsJson as unknown as Settings;

const fullPlans = (plansJson as unknown as (CatalogPlan & Record<string, unknown>)[]).filter((p) => p.isActive !== false);

export function toCatalogPlan(p: CatalogPlan & Record<string, unknown>): CatalogPlan {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    subCategory: p.subCategory,
    tagline: p.tagline,
    description: p.description,
    badge: p.badge,
    imageUrl: p.imageUrl,
    priceUnit: p.priceUnit,
    isFreeReward: p.isFreeReward,
    requiredInvites: p.requiredInvites,
    monthlyPrice: p.monthlyPrice,
    quarterlyPrice: p.quarterlyPrice,
    yearlyPrice: p.yearlyPrice,
    ramMb: p.ramMb,
    cpuPercent: p.cpuPercent,
    diskMb: p.diskMb,
    backups: p.backups,
    features: p.features,
    isFeatured: p.isFeatured,
    sortOrder: p.sortOrder,
    metadataJson: p.metadataJson as Record<string, unknown> | undefined,
  };
}

export const catalogPlans: CatalogPlan[] = fullPlans
  .map(toCatalogPlan)
  .sort((a, b) => a.sortOrder - b.sortOrder);

export const plansByCategory = (category: CategoryKey) => catalogPlans.filter((p) => p.category === category);

export const panelUrl = settings.panelUrl || 'https://panel.hexaclouds.fun';
export const supportEmail = settings.supportEmail || 'support@hexaclouds.fun';
