'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AppShell } from './AppShell';
import { DEMO_COURTS, HOURS, PRODUCT_NAME } from './demo-data';
import { Icon } from './icons';

export function HomeView() {
  const [courtCount, setCourtCount] = useState(DEMO_COURTS.filter((c) => c.active).length);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/courts');
        if (!res.ok) {
          return;
        }
        const data: unknown = await res.json();
        if (
          typeof data === 'object' &&
          data !== null &&
          'courts' in data &&
          Array.isArray(Reflect.get(data, 'courts'))
        ) {
          const courts = Reflect.get(data, 'courts') as { active?: boolean }[];
          const active = courts.filter((c) => c.active !== false).length;
          if (active > 0) {
            setCourtCount(active);
          }
        }
      } catch {
        /* demo count stays */
      }
    })();
  }, []);

  return (
    <AppShell showBrand>
      <p className="st-lead" style={{ marginBottom: '0.35rem' }}>
        Facility ops + balanced pickup in one dark court shell.
      </p>
      <h1 className="st-title">{PRODUCT_NAME}</h1>

      <div className="st-home-desktop">
        <section className="st-hero-card" aria-label="Facility status">
          <div className="st-hero-visual" aria-hidden="true">
            <div className="st-court-lines" />
            <div className="st-ball st-ball--hero" />
          </div>
          <div className="st-hero-meta">
            <span className="st-status-pill">
              <span className="st-status-dot" />
              {courtCount} Courts Online
            </span>
            <span className="st-hours">{HOURS}</span>
          </div>
        </section>

        <div className="st-tile-grid">
          <Link className="st-tile" href="/complex">
            <Icon name="grid_view" />
            <strong>Court Complex</strong>
            <span>Zoom &amp; manage.</span>
          </Link>
          <Link className="st-tile" href="/rentals">
            <Icon name="assignment" />
            <strong>Rental Log</strong>
            <span>Track bookings.</span>
          </Link>
        </div>

        <section className="st-section" aria-labelledby="open-run-heading">
          <div className="st-section-head">
            <h2 id="open-run-heading">Tonight&apos;s Open Run</h2>
            <span className="st-badge st-badge--upcoming">Live Tonight</span>
          </div>
          <div className="st-run-card">
            <h3>5v5 Full-Court Run</h3>
            <div className="st-run-meta">
              <span>19:00 · Court 1 &amp; 2</span>
              <strong>8/10 SPOTS</strong>
            </div>
            <Link className="st-btn st-btn--primary st-btn--block" href="/complex">
              Explore Live Courts
            </Link>
          </div>
        </section>
      </div>

      <div className="st-chip-row" aria-label="More">
        <Link className="st-chip" href="/stats">
          Statistics
        </Link>
        <Link className="st-chip" href="/players">
          Players
        </Link>
        <Link className="st-chip" href="/staff">
          Staff Hub
        </Link>
        <Link className="st-chip" href="/assistant">
          FAQ
        </Link>
      </div>
    </AppShell>
  );
}
