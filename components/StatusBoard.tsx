import { Activity, AlertCircle, CheckCircle2, Gauge, Info, MapPin, Server } from 'lucide-react';
import Link from 'next/link';
import SectionHeading from '@/components/SectionHeading';
import { STATUS_SNAPSHOT } from '@/lib/catalog';

export default function StatusBoard({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`section status ${compact ? 'status-compact' : ''}`} id="network" data-atmosphere="status" aria-labelledby="status-title">
      <div className="container">
        <SectionHeading
          eyebrow="NETWORK STATUS"
          title={
            <span id="status-title">
              Infrastructure status, <span className="text-accent">published clearly.</span>
            </span>
          }
          description="A clear snapshot of the HexaClouds game panel API, core services and compute regions. Published values, with the snapshot state shown honestly."
        />

        <div className="status-disclaimer" role="note">
          <Info size={16} aria-hidden="true" />
          <p>
            <strong>Published snapshot, not live telemetry.</strong> This site is not connected to a live monitoring feed. The service and region values below come from the published HexaClouds status snapshot. For current updates, ask in the official Discord or check this page again later.
          </p>
        </div>

        <div className="status-board">
          <div className="status-top">
            <div className="status-state">
              <span className="status-orb" aria-hidden="true">
                <Activity size={22} />
              </span>
              <div>
                <p className="eyebrow">PUBLISHED SUMMARY</p>
                <h3>All Core Systems Operational</h3>
                <p>Based on the source status snapshot for core systems.</p>
              </div>
            </div>
            <div className="status-mode">
              <span className="status-chip">
                <span className="status-chip-dot" aria-hidden="true" /> SNAPSHOT MODE
              </span>
              <p>Static values · no polling · no synthetic latency</p>
            </div>
          </div>

          <div className="status-services">
            {STATUS_SNAPSHOT.services.map((service) => {
              const ok = service.state === 'Operational';
              return (
                <div className="status-service" key={service.name}>
                  <span className={`status-service-icon ${ok ? 'is-ok' : 'is-wait'}`} aria-hidden="true">
                    {ok ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  </span>
                  <div>
                    <h4>{service.name}</h4>
                    <p>{service.detail}</p>
                  </div>
                  <span className={`status-service-state ${ok ? 'is-ok' : 'is-wait'}`}>{service.state}</span>
                </div>
              );
            })}
          </div>

          <div className="status-regions-head">
            <div>
              <p className="eyebrow">
                <Server size={13} aria-hidden="true" /> COMPUTE REGIONS &amp; NODES
              </p>
              <h3>Published capacity and latency values</h3>
            </div>
            <span className="status-regions-meta">
              <MapPin size={13} aria-hidden="true" /> 03 regions · India &amp; Singapore
            </span>
          </div>

          <div className="status-nodes">
            {STATUS_SNAPSHOT.nodes.map((node) => {
              const percent = Math.round((node.slotsUsed / node.slotsTotal) * 100);
              return (
                <article className="status-node" key={node.name}>
                  <div className="status-node-top">
                    <span className="node-flag" aria-hidden="true">
                      {node.country}
                    </span>
                    <div>
                      <h4>{node.name}</h4>
                      <p>{node.location}</p>
                    </div>
                    <span className="node-state">
                      <i aria-hidden="true" /> {node.state}
                    </span>
                  </div>

                  <p className="node-processor">{node.processor}</p>

                  <div className="node-meter">
                    <div className="node-meter-head">
                      <span>Slots published</span>
                      <strong>
                        {node.slotsUsed}/{node.slotsTotal} <em>({percent}%)</em>
                      </strong>
                    </div>
                    <div className="node-meter-track" role="img" aria-label={`${node.slotsUsed} of ${node.slotsTotal} slots published, ${percent} percent`}>
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>

                  <div className="node-latency">
                    <Gauge size={15} aria-hidden="true" />
                    <span>Published latency</span>
                    <strong>{node.latencyMs} ms</strong>
                  </div>
                </article>
              );
            })}
          </div>

          {!compact && (
            <div className="status-readout">
              <div>
                <span>Source</span>
                <strong>Published HexaClouds status snapshot</strong>
              </div>
              <div>
                <span>Panel endpoint</span>
                <strong>panel.hexaclouds.fun</strong>
              </div>
              <div>
                <span>Data type</span>
                <strong>Static configuration snapshot</strong>
              </div>
              <div>
                <span>Live feed</span>
                <strong>Not connected in this frontend</strong>
              </div>
            </div>
          )}
        </div>

        <p className="status-footnote">
          Slot counts and latency are published configuration values, not a live measurement. The Pterodactyl panel API is listed as “Standby / Awaiting Key” in the snapshot. See the{' '}
          <Link href="/infrastructure">infrastructure page</Link>{' '}
          for the hardware details behind these regions.
        </p>
      </div>
    </section>
  );
}
