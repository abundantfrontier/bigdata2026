import { NavLink, Link, Outlet } from 'react-router-dom';
import event from '../data/event.json';
import partners from '../data/partners.json';
import { currentPhase } from '../lib/time';
import { useState } from 'react';

const NAV = [
  ['/', 'Home'],
  ['/schedule', 'Schedule'],
  ['/get-ready', 'Get Ready'],
  ['/materials', 'Materials'],
  ['/survey', 'Survey'],
  ['/people', 'People'],
  ['/about', 'About'],
];

export function Caption({ children }) {
  return <p className="caption">{children}</p>;
}

export function Tbd({ children = 'TBD' }) {
  return <span className="tbd">{children}</span>;
}

/** Shows "TBD" for empty or "TBD" values. */
export function Val({ v }) {
  return !v || v === 'TBD' ? <Tbd /> : <>{v}</>;
}

function Logo({ p }) {
  const [failed, setFailed] = useState(false);
  const inner = failed ? (
    <span>{p.name}</span>
  ) : (
    <img src={`${import.meta.env.BASE_URL}logos/${p.logo}`} alt={p.fullName || p.name} onError={() => setFailed(true)} loading="lazy" />
  );
  return p.url ? <a href={p.url} title={p.fullName || p.name}>{inner}</a> : inner;
}

export default function Layout() {
  const phase = currentPhase();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap">
          <div className="header-top">
            <Link to="/" className="eyebrow">Costa Rica Big Data School</Link>
            <div className="phase-nav" aria-label="Course phases">
              {event.phases.map((p, i) => (
                <span key={p}>
                  {i > 0 && <span className="sep" aria-hidden="true">· </span>}
                  <span className={p === phase ? 'on' : ''} aria-current={p === phase ? 'step' : undefined}>{p}</span>
                </span>
              ))}
            </div>
          </div>
          <nav className="main-nav" aria-label="Main">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="wrap">
          <Outlet />
        </div>
      </main>
      <footer className="site-footer">
        <div className="logo-strip">
          <div className="wrap">
            <ul>
              {[...partners.partners, ...partners.hosts].filter((p) => p.logo).map((p) => (
                <li key={p.name}><Logo p={p} /></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap footer-meta">
          {event.name} · {event.datesLabel} · <a href={event.officialUrl}>Official event page</a> · <a href={`mailto:${event.contact.email}`}>{event.contact.email}</a>
        </div>
      </footer>
    </>
  );
}
