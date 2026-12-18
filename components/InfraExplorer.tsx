'use client';

import { useState } from 'react';
import { Cpu, Globe2, HardDrive, LayoutDashboard, Network } from 'lucide-react';
import { INFRA_COMPONENTS } from '@/lib/catalog';

const ICONS = {
  compute: Cpu,
  storage: HardDrive,
  network: Network,
  panel: LayoutDashboard,
  edge: Globe2,
} as const;

const HOTSPOT_POSITIONS: Record<string, string> = {
  compute: 'hotspot-compute',
  storage: 'hotspot-storage',
  network: 'hotspot-network',
  panel: 'hotspot-panel',
  edge: 'hotspot-edge',
};

export default function InfraExplorer() {
  const [activeId, setActiveId] = useState('compute');
  const active = INFRA_COMPONENTS.find((item) => item.id === activeId) || INFRA_COMPONENTS[0];

  return (
    <div className="infra-explorer" data-reveal>
      <div className="infra-stage" data-active={activeId}>
        <div className="infra-stage-glow" aria-hidden="true" />
        <div className="infra-stage-grid" aria-hidden="true" />
        <div className="infra-stage-scan" aria-hidden="true" />

        <div className="infra-stage-hud" aria-hidden="true">
          <span>
            <i className="signal-dot" /> DEL-01 // INFRASTRUCTURE VIEW
          </span>
          <span>NODE 01 / 03</span>
        </div>

        <div className="rig-scene" aria-hidden="true">
          <div className="rig-orbit rig-orbit-1" />
          <div className="rig-orbit rig-orbit-2" />
          <div className="rig-beam" />

          <div className="rig-tower rig-tower-left">
            <span className="rig-cap" />
            <div className="rig-face">
              {Array.from({ length: 7 }, (_, i) => (
                <span className="rig-bay" key={i}>
                  <i />
                  <i />
                </span>
              ))}
            </div>
            <span className="rig-rail" />
          </div>

          <div className="rig-tower rig-tower-main">
            <span className="rig-cap">
              <i />
              <i />
              <i />
            </span>
            <div className="rig-face">
              {Array.from({ length: 10 }, (_, i) => (
                <span className="rig-bay" key={i}>
                  <i />
                  <i />
                  <b />
                </span>
              ))}
            </div>
            <span className="rig-rail" />
            <span className="rig-foot">
              <i />
              <i />
              <i />
            </span>
          </div>

          <div className="rig-tower rig-tower-right">
            <span className="rig-cap" />
            <div className="rig-face">
              {Array.from({ length: 8 }, (_, i) => (
                <span className="rig-bay" key={i}>
                  <i />
                  <i />
                </span>
              ))}
            </div>
            <span className="rig-rail" />
          </div>

          <div className="rig-chip">
            <span className="rig-chip-die">HEXA</span>
            <span className="rig-chip-pins">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>

        <div className="infra-nodes" aria-hidden="true">
          <span>DELHI · IN-01</span>
          <span>MUMBAI · IN-01</span>
          <span>SINGAPORE · SG-01</span>
        </div>

        {INFRA_COMPONENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`hotspot ${HOTSPOT_POSITIONS[item.id]} ${activeId === item.id ? 'is-active' : ''}`}
            aria-label={`Show ${item.label} details`}
            aria-pressed={activeId === item.id}
            onClick={() => setActiveId(item.id)}
          >
            <span className="hotspot-dot" aria-hidden="true" />
            <span className="hotspot-label">
              <em>{item.index}</em>
              {item.label}
            </span>
          </button>
        ))}
      </div>

      <div className="infra-panel">
        <div className="infra-tabs" role="tablist" aria-label="Infrastructure components">
          {INFRA_COMPONENTS.map((item) => {
            const Icon = ICONS[item.id as keyof typeof ICONS] || Cpu;
            const selected = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="infra-detail"
                tabIndex={selected ? 0 : -1}
                className={`infra-tab ${selected ? 'is-active' : ''}`}
                onClick={() => setActiveId(item.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  event.preventDefault();
                  const index = INFRA_COMPONENTS.findIndex((entry) => entry.id === activeId);
                  const dir = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
                  const next = INFRA_COMPONENTS[(index + dir + INFRA_COMPONENTS.length) % INFRA_COMPONENTS.length];
                  setActiveId(next.id);
                  window.setTimeout(() => document.getElementById(`infra-tab-${next.id}`)?.focus(), 0);
                }}
                id={`infra-tab-${item.id}`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
                <em>{item.index}</em>
              </button>
            );
          })}
        </div>

        <div id="infra-detail" role="tabpanel" aria-labelledby={`infra-tab-${active.id}`} className="infra-detail" key={active.id}>
          <p className="eyebrow">
            COMPONENT {active.index} / 05
          </p>
          <h3>{active.title}</h3>
          <p className="infra-summary">{active.summary}</p>
          <dl className="infra-specs">
            {active.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
          <p className="infra-note">{active.note}</p>
        </div>
      </div>
    </div>
  );
}
