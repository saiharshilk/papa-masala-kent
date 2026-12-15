import { useEffect, useState } from 'react';
import { business } from '../content/business';
import { t } from '../content/i18n';
import { Logo } from './Logo';
import { Garland, Icon, Lotus, Chili } from './Deco';
import { honk } from '../lib/horn';
import { useSessionFlag } from '../lib/hooks';
import { CallButton, DirectionsButton, OrderButton } from './common';

/* ------------------------------------------------------------------ notice banner */
export function NoticeBanner() {
  const notice = business.notice;
  const [dismissed, setDismissed] = useSessionFlag(`pm-notice:${notice ?? ''}`);
  if (!notice || dismissed) return null;
  const chunk = (
    <>
      {notice}
      <Lotus size={22} style={{ margin: '0 1.2rem', verticalAlign: 'middle' }} />
    </>
  );
  return (
    <aside aria-label={t.a11y.notice} style={{ position: 'relative', background: 'var(--magenta)', color: 'var(--chai-cream)', zIndex: 60 }}>
      <div className="scallops" style={{ ['--sc' as string]: 'var(--mango)', ['--sc2' as string]: 'var(--chili)', position: 'absolute', bottom: -18, left: 0, right: 0, zIndex: 1 }} aria-hidden="true" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 52, paddingRight: 8 }}>
        <p className="sr-only">{notice}</p>
        <div className="marquee" aria-hidden="true" style={{ overflow: 'hidden', flex: 1, fontFamily: 'var(--font-plate)', fontSize: '0.95rem', letterSpacing: '0.04em' }}>
          <div className="marquee-track">
            <span>{chunk}{chunk}{chunk}</span>
            <span>{chunk}{chunk}{chunk}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t.actions.dismiss}
          style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 999, border: '2.5px solid var(--ink)', background: 'var(--chai-cream)', color: 'var(--ink)', cursor: 'pointer' }}
        >
          <span style={{ width: 20, height: 20, display: 'inline-flex' }}>{Icon.close}</span>
        </button>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ nav */
const LINKS = [
  { href: '#menu', label: t.nav.menu },
  { href: '#burger-lab', label: t.nav.burgerLab },
  { href: '#about', label: t.nav.about },
  { href: '#visit', label: t.nav.visit },
  { href: '#reviews', label: t.nav.reviews },
];

export function Nav() {
  const [sound, setSound] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 40 }}>
      <nav aria-label="Main" style={{ background: 'var(--truck-blue)', borderBottom: '3px solid var(--ink)', position: 'relative' }}>
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 68, paddingBlock: 6 }}>
          <a
            href="#top"
            onClick={() => sound && honk()}
            style={{ display: 'block', flex: 'none', marginTop: 4 }}
            aria-label="Papa Masala, back to top"
          >
            <Logo compact />
          </a>
          <ul className="nav-links" style={{ listStyle: 'none', margin: '0 0 0 auto', padding: 0, gap: 4 }}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a className="nav-link" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={sound}
            onClick={() => {
              const next = !sound;
              setSound(next);
              if (next) honk();
            }}
            title={sound ? t.nav.hornOn : t.nav.hornOff}
            style={{ marginLeft: 'auto' }}
          >
            <span style={{ width: 22, height: 22, display: 'inline-flex' }}>{sound ? Icon.sound : Icon.mute}</span>
            <span className="sr-only">{sound ? t.nav.hornOn : t.nav.hornOff}</span>
            <span className="icon-btn-text" aria-hidden="true">
              {sound ? 'Horn on' : 'Horn off'}
            </span>
          </button>
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true" style={{ fontFamily: 'var(--font-plate)', fontSize: '0.8rem' }}>
              {open ? 'Close' : 'Menu'}
            </span>
            <span className="sr-only">{open ? t.nav.closeMenu : t.nav.openMenu}</span>
          </button>
        </div>
        {open && (
          <ul id="mobile-menu" className="mobile-menu" style={{ listStyle: 'none', margin: 0, padding: '0.5rem 1rem 1rem' }}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a className="nav-link" href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: '100%', pointerEvents: 'none', height: 0 }}>
          <div style={{ marginTop: -6 }}>
            <Garland swags={8} height={42} />
          </div>
        </div>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------------ mobile action bar */
export function MobileActionBar() {
  return (
    <nav className="action-bar" aria-label="Quick actions">
      <CallButton tone="chili" label={t.actions.call} />
      <DirectionsButton tone="teal" label={t.actions.directions} />
      <OrderButton tone="cream" label="Order" />
    </nav>
  );
}

/* ------------------------------------------------------------------ footer */
export function Footer() {
  const b = business;
  return (
    <footer style={{ position: 'relative', background: 'var(--ink)', color: 'var(--chai-cream)', marginTop: 40 }}>
      <div className="scallops scallops--up" aria-hidden="true" style={{ position: 'absolute', top: -18, left: 0, right: 0 }} />
      <div className="wrap" style={{ paddingBlock: '3.5rem 7.5rem', display: 'grid', gap: '1.5rem', justifyItems: 'center', textAlign: 'center' }}>
        <Logo />
        <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
          {b.name} · <a href={b.directionsUrl} target="_blank" rel="noopener">{b.address.full}</a> · <a href={b.phone.tel}>{b.phone.display}</a>
        </p>
        <p style={{ margin: 0, color: '#d9d2e6' }}>{t.footer.listingNote}</p>
        {!b.isApprovedByOwner && (
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#d9d2e6', fontStyle: 'italic' }}>{t.footer.concept}</p>
        )}
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: '1rem' }}>
          <Chili size={34} flip />
          <span className="plate plate--chili" style={{ fontSize: '1.05rem', padding: '0.7em 1.2em' }}>
            {t.footer.hornPlate}
          </span>
          <Chili size={34} />
        </div>
      </div>
    </footer>
  );
}
