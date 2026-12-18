'use client';

import { useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  Code2,
  Gamepad2,
  LayoutGrid,
  MessageCircle,
  Server,
  SlidersHorizontal,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import {
  CATEGORY_ORDER,
  RECURRING_CATEGORIES,
  SUBCATEGORY_META,
  actionLabel,
  cpuLabel,
  formatRupees,
  orderCycle,
  priceForCycle,
  priceSuffix,
  type BillingCycle,
  type CatalogPlan,
  type CategoryConfig,
  type CategoryKey,
} from '@/lib/catalog';
import { asset } from '@/lib/assets';

interface PlanCatalogProps {
  plans: CatalogPlan[];
  categoryConfigs: Record<CategoryKey, CategoryConfig>;
  currencySymbol: string;
  quarterlyDiscountPct: number;
  yearlyDiscountPct: number;
  discordUrl: string;
  initialCategory?: CategoryKey;
}

const CATEGORY_ICONS = {
  MINECRAFT: Gamepad2,
  VPS: Server,
  DISCORD_BOT: Bot,
  DEVELOPMENT: Code2,
  EXTRAS: Sparkles,
} as const;

const CYCLES: { key: BillingCycle; label: string; saving?: string }[] = [
  { key: 'MONTHLY', label: 'Monthly' },
  { key: 'QUARTERLY', label: 'Quarterly' },
  { key: 'YEARLY', label: 'Yearly' },
];

const RAM_FILTERS = [
  { value: 0, label: 'All specs' },
  { value: 4, label: '4+ GB RAM' },
  { value: 8, label: '8+ GB RAM' },
  { value: 16, label: '16+ GB RAM' },
  { value: 32, label: '32+ GB RAM' },
];

type TiltStyle = CSSProperties & { '--i': string; '--rx': string; '--ry': string };

function firstSubcategory(plans: CatalogPlan[], category: CategoryKey): string {
  const options = SUBCATEGORY_META[category] || [];
  return options.find((option) => plans.some((plan) => plan.category === category && plan.subCategory === option.key))?.key || options[0]?.key || '';
}

function gb(mb: number): string {
  if (!mb) return '—';
  const value = mb / 1024;
  return `${Number.isInteger(value) ? value : value.toFixed(1)} GB`;
}

function PlanCard({
  plan,
  index,
  cycle,
  currencySymbol,
  discordUrl,
  expanded,
  onToggle,
}: {
  plan: CatalogPlan;
  index: number;
  cycle: BillingCycle;
  currencySymbol: string;
  discordUrl: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const price = priceForCycle(plan, cycle);
  const suffix = priceSuffix(plan, cycle);
  const href = discordUrl;
  const showSpecs = plan.ramMb > 0 || plan.cpuPercent > 0 || plan.diskMb > 0;
  const detailId = `plan-detail-${plan.id}`;

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--ry', `${(px * 5.5).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-py * 4.5).toFixed(2)}deg`);
  };
  const onLeave = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--ry', '0deg');
    event.currentTarget.style.setProperty('--rx', '0deg');
  };

  const style: TiltStyle = {
    '--i': String(Math.min(index, 12)),
    '--rx': '0deg',
    '--ry': '0deg',
  };

  return (
    <article
      className={`plan-card ${plan.isFeatured ? 'is-featured' : ''} ${plan.isFreeReward ? 'is-free' : ''} ${expanded ? 'is-expanded' : ''}`}
      data-cat={plan.category}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="plan-hardware" aria-hidden="true">
        {plan.imageUrl && <span className="plan-photo" style={{ backgroundImage: `url(${asset(plan.imageUrl)})` }} />}
        <span className="plan-hardware-code">
          {plan.category} <i>/</i> {plan.subCategory.replace(/_/g, ' ')}
        </span>
        {(plan.badge || plan.isFeatured) && <span className="plan-badge">{plan.badge || 'Recommended'}</span>}
        <div className="plan-device">
          <span className="plan-device-glow" />
          <span className="plan-device-chip">
            {(() => {
              const Icon = CATEGORY_ICONS[plan.category];
              return <Icon size={28} strokeWidth={1.5} />;
            })()}
          </span>
          <span className="plan-device-lines">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="plan-device-led" />
        </div>
      </div>

      <div className="plan-body">
        <div className="plan-heading">
          <h3>{plan.name}</h3>
          <p className="plan-tagline">{plan.tagline}</p>
        </div>

        <div className="plan-price-row">
          {plan.isFreeReward ? (
            <>
              <span className="plan-price-value plan-price-free">FREE</span>
              <span className="plan-price-unit">{plan.requiredInvites} valid invites</span>
            </>
          ) : (
            <>
              <span className="plan-price-value">{formatRupees(price, currencySymbol)}</span>
              <span className="plan-price-unit">{suffix}</span>
            </>
          )}
        </div>

        <ul className="plan-features">
          {plan.features.map((feature) => (
            <li key={feature}>
              <Check size={13} aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {expanded && (
          <div id={detailId} className="plan-details">
            <p className="plan-description">{plan.description}</p>
            {showSpecs && (
              <dl className="plan-spec-grid">
                {plan.ramMb > 0 && (
                  <div>
                    <dt>Memory</dt>
                    <dd>{gb(plan.ramMb)} RAM</dd>
                  </div>
                )}
                {plan.cpuPercent > 0 && (
                  <div>
                    <dt>CPU</dt>
                    <dd>{cpuLabel(plan.cpuPercent)}</dd>
                  </div>
                )}
                {plan.diskMb > 0 && (
                  <div>
                    <dt>Storage</dt>
                    <dd>{gb(plan.diskMb)} NVMe</dd>
                  </div>
                )}
                {plan.backups > 0 && (
                  <div>
                    <dt>Backups</dt>
                    <dd>{plan.backups} automated</dd>
                  </div>
                )}
              </dl>
            )}
            <p className="plan-detail-note">
              {plan.isFreeReward
                ? 'Free reward tiers are verified by staff through a Discord ticket. Fake or fraudulent invites are ineligible.'
                : 'Final specifications are confirmed by the HexaClouds team before payment in the official Discord.'}
            </p>
          </div>
        )}

        <div className="plan-actions">
          {plan.isFreeReward ? (
            <>
              <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                <span className="btn-label">
                  <MessageCircle size={15} aria-hidden="true" /> Join Discord
                </span>
              </a>
              <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                <span className="btn-label">
                  Open Ticket <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </a>
            </>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm plan-order">
              <span className="btn-label">
                {actionLabel(plan)} <ArrowRight size={15} aria-hidden="true" />
              </span>
            </a>
          )}
          <button type="button" className="plan-inspect" onClick={onToggle} aria-expanded={expanded} aria-controls={detailId}>
            {expanded ? (
              <>
                Hide specs <X size={14} aria-hidden="true" />
              </>
            ) : (
              <>
                Specs <SlidersHorizontal size={14} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function PlanCatalog({
  plans,
  categoryConfigs,
  currencySymbol,
  quarterlyDiscountPct,
  yearlyDiscountPct,
  discordUrl,
  initialCategory,
}: PlanCatalogProps) {
  const categories = useMemo(
    () => CATEGORY_ORDER.filter((key) => categoryConfigs[key]?.visible !== false && plans.some((plan) => plan.category === key)),
    [plans, categoryConfigs],
  );
  const startCategory = initialCategory && categories.includes(initialCategory) ? initialCategory : categories[0] || 'MINECRAFT';
  const [category, setCategory] = useState<CategoryKey>(startCategory);
  const [subCategory, setSubCategory] = useState<string>(() => firstSubcategory(plans, startCategory));
  const [cycle, setCycle] = useState<BillingCycle>('MONTHLY');
  const [ramFilter, setRamFilter] = useState(0);
  const [compare, setCompare] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const subOptions = useMemo(
    () => (SUBCATEGORY_META[category] || []).filter((sub) => plans.some((plan) => plan.category === category && plan.subCategory === sub.key)),
    [category, plans],
  );
  const config = categoryConfigs[category];
  const subMeta = subOptions.find((sub) => sub.key === subCategory);

  const supportsCycle = RECURRING_CATEGORIES.includes(category) && subCategory !== 'FREE_REWARD';
  const supportsRamFilter = ['MINECRAFT', 'VPS', 'DISCORD_BOT'].includes(category) && subCategory !== 'FREE_REWARD';
  const activeCycle: BillingCycle = supportsCycle ? cycle : 'MONTHLY';

  const basePlans = useMemo(
    () =>
      plans
        .filter((plan) => plan.category === category && plan.subCategory === subCategory)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [plans, category, subCategory],
  );
  const visiblePlans = useMemo(
    () => basePlans.filter((plan) => !supportsRamFilter || !ramFilter || plan.ramMb >= ramFilter * 1024),
    [basePlans, ramFilter, supportsRamFilter],
  );
  const hardwareCompare = basePlans.some((plan) => plan.ramMb > 0 || plan.cpuPercent > 0 || plan.diskMb > 0);
  const comparePlans = visiblePlans;

  const selectCategory = (key: CategoryKey) => {
    if (key === category) return;
    setCategory(key);
    setSubCategory(firstSubcategory(plans, key));
    setRamFilter(0);
    setCompare(false);
    setExpandedId(null);
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % categories.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + categories.length) % categories.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = categories.length - 1;
    const key = categories[next];
    selectCategory(key);
    window.setTimeout(() => document.getElementById(`cat-tab-${key}`)?.focus(), 0);
  };

  const gridKey = `${category}-${subCategory}-${activeCycle}-${ramFilter}`;
  const categoryCount = plans.filter((plan) => plan.category === category).length;

  return (
    <div className="catalog" data-atmosphere="plans">
      <div className="catalog-tabs" role="tablist" aria-label="Hosting categories">
        {categories.map((key, index) => {
          const Icon = CATEGORY_ICONS[key];
          const active = category === key;
          return (
            <button
              key={key}
              id={`cat-tab-${key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="catalog-panel"
              tabIndex={active ? 0 : -1}
              className={`catalog-tab ${active ? 'is-active' : ''}`}
              onClick={() => selectCategory(key)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{categoryConfigs[key].label}</span>
              <em>{plans.filter((plan) => plan.category === key).length}</em>
            </button>
          );
        })}
      </div>

      <div id="catalog-panel" role="tabpanel" aria-labelledby={`cat-tab-${category}`} className="catalog-panel">
        <div className="catalog-head">
          <div className="catalog-head-copy">
            <p className="eyebrow">
              {config.badge} <span className="eyebrow-divider" aria-hidden="true" /> {categoryCount} plans
            </p>
            <h3>{config.label}</h3>
            <p className="catalog-description">{config.description}</p>
          </div>

          <div className="catalog-controls">
            {supportsCycle && (
              <div className="cycle-switch" role="group" aria-label="Billing cycle">
                {CYCLES.map((item) => {
                  const active = activeCycle === item.key;
                  const saving = item.key === 'QUARTERLY' ? quarterlyDiscountPct : item.key === 'YEARLY' ? yearlyDiscountPct : 0;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`cycle-option ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => setCycle(item.key)}
                    >
                      <span>{item.label}</span>
                      {saving > 0 && <em>−{saving}%</em>}
                    </button>
                  );
                })}
              </div>
            )}
            {!supportsCycle && (
              <div className="cycle-note">
                <Sparkles size={14} aria-hidden="true" />
                <span>Fixed billing · no cycle switch for this category</span>
              </div>
            )}
            <button type="button" className={`compare-toggle ${compare ? 'is-active' : ''}`} onClick={() => setCompare((value) => !value)} aria-pressed={compare}>
              {compare ? <LayoutGrid size={15} aria-hidden="true" /> : <Table2 size={15} aria-hidden="true" />}
              {compare ? 'Show product cards' : 'Compare plans'}
            </button>
          </div>
        </div>

        {(subOptions.length > 1 || supportsRamFilter) && (
          <div className="catalog-filters">
            {subOptions.length > 1 && (
              <div className="sub-tabs" role="group" aria-label={`${config.label} series`}>
                {subOptions.map((sub) => (
                  <button
                    key={sub.key}
                    type="button"
                    className={`sub-tab ${subCategory === sub.key ? 'is-active' : ''}`}
                    aria-pressed={subCategory === sub.key}
                    onClick={() => {
                      setSubCategory(sub.key);
                      setRamFilter(0);
                      setCompare(false);
                      setExpandedId(null);
                    }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}
            {supportsRamFilter && (
              <div className="ram-filter">
                <label htmlFor="ram-filter">Minimum RAM</label>
                <select id="ram-filter" value={ramFilter} onChange={(event) => setRamFilter(Number(event.target.value))}>
                  {RAM_FILTERS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {subMeta && <p className="catalog-subsentence">{subMeta.subtitle}</p>}

        {compare ? (
          visiblePlans.length > 0 ? (
            <div className="compare-scroll" tabIndex={0} role="region" aria-label="Plan comparison table">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th scope="col">Plan</th>
                    {hardwareCompare && (
                      <>
                        <th scope="col">RAM</th>
                        <th scope="col">CPU</th>
                        <th scope="col">NVMe</th>
                        <th scope="col">Backups</th>
                      </>
                    )}
                    {!hardwareCompare && <th scope="col">Includes</th>}
                    <th scope="col">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {comparePlans.map((plan) => (
                    <tr key={plan.id} className={plan.isFeatured ? 'is-featured' : ''}>
                      <th scope="row">
                        <span>{plan.name}</span>
                        {plan.isFeatured && <em>Recommended</em>}
                      </th>
                      {hardwareCompare ? (
                        <>
                          <td>{gb(plan.ramMb)}</td>
                          <td>{plan.cpuPercent > 0 ? cpuLabel(plan.cpuPercent) : '—'}</td>
                          <td>{gb(plan.diskMb)}</td>
                          <td>{plan.backups > 0 ? plan.backups : '—'}</td>
                        </>
                      ) : (
                        <td className="compare-includes">{plan.tagline}</td>
                      )}
                      <td className="compare-price">
                        {plan.isFreeReward
                          ? `${plan.requiredInvites} invites`
                          : `${formatRupees(priceForCycle(plan, activeCycle), currencySymbol)}${priceSuffix(plan, activeCycle) === 'one-time' ? ' one-time' : priceSuffix(plan, activeCycle)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="catalog-empty">
              <p>No plans match this RAM filter.</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRamFilter(0)}>
                <span className="btn-label">Reset filter</span>
              </button>
            </div>
          )
        ) : visiblePlans.length > 0 ? (
          <div className="plan-grid" key={gridKey}>
            {visiblePlans.map((plan, index) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                index={index}
                cycle={activeCycle}
                currencySymbol={currencySymbol}
                discordUrl={discordUrl}
                expanded={expandedId === plan.id}
                onToggle={() => setExpandedId((current) => (current === plan.id ? null : plan.id))}
              />
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <p>No plans match this RAM filter. Try a lower minimum.</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRamFilter(0)}>
              <span className="btn-label">Reset filter</span>
            </button>
          </div>
        )}

        {category === 'MINECRAFT' && subCategory === 'FREE_REWARD' && (
          <p className="catalog-reward-note">
            Valid invites only. Fake or fraudulent invites are ineligible and every reward claim is subject to staff verification. Claim through an official support ticket after joining Discord.
          </p>
        )}
        {category === 'VPS' && subCategory === 'RYZEN_VPS' && (
          <p className="catalog-reward-note catalog-reward-note-blue">
            Need a dedicated IPv4 address on your Delhi Ryzen VPS? Add “Install IPv4 in VPS” for ₹199. <a href={discordUrl} target="_blank" rel="noopener noreferrer">Ask on Discord <ArrowUpRight size={13} aria-hidden="true" /></a>
          </p>
        )}

        <div className="catalog-footnote">
          <span>
            <i className="signal-dot" aria-hidden="true" /> 3 active regions · Instant setup · Orders in the official Discord
          </span>
          <span className="catalog-footnote-links">
            Official Discord ordering only
            <a href="/infrastructure">View infrastructure hardware</a>
            <a href="/terms">Refund &amp; payment scam policy</a>
          </span>
          <span>
            Need a custom enterprise quote?{' '}
            <a href={discordUrl} target="_blank" rel="noopener noreferrer">
              Open a sales ticket on Discord <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}
