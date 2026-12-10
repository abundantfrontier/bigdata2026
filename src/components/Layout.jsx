import { NavLink, Link, Outlet } from 'react-router-dom';
import { useState } from 'react';
import event from '../data/event.json';
import partners from '../data/partners.json';
import { currentPhase } from '../lib/time';
import { useI18n, LANGS } from '../i18n';

const NAV = [
  ['/', 'home'],
  ['/schedule', 'schedule'],
  ['/get-ready', 'getReady'],
  ['/materials', 'materials'],
  ['/projects', 'projects'],
  ['/survey', 'survey'],
  ['/people', 'people'],
  ['/about', 'about'],
];

export function Caption({ children }) {
  return <p className="caption">{children}</p>;
}

export function Tbd() {
  const { t } = useI18n();
  return <span className="tbd">{t('common.tbd')}</span>;
}

/** Shows the TBD label for empty or "TBD" values. */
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

export function LanguagePicker() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="lang-pick">
      <span className="sr-only">{t('common.language')}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-2.9a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8ZM12 4c.8 1.1 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.9 1.9-4ZM4.3 14a8 8 0 0 1 0-4h3.3a16.5 16.5 0 0 0 0 4H4.3Zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 0 1 5.1 16ZM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.3 6.7 8 8Zm4 12c-.8-1.1-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.9-1.9 4Zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4Zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6Zm1.8-5.6a16.5 16.5 0 0 0 0-4h3.3a8 8 0 0 1 0 4h-3.3Z"/></svg>
      <select value={lang} onChange={(e) => setLang(e.target.value)}>
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} lang={l.html}>{l.label}</option>
        ))}
      </select>
    </label>
  );
}

export default function Layout() {
  const phase = currentPhase();
  const { t, tc, info, dates } = useI18n();
  return (
    <>
      <a className="skip-link" href="#main">{t('common.skip')}</a>
      <header className="site-header">
        <div className="wrap">
          <div className="header-top">
            <Link to="/" className="eyebrow" lang="en">Costa Rica Big Data School</Link>
            <div className="header-right">
              <div className="phase-nav" aria-label={t('common.phases')}>
                {event.phases.map((p, i) => (
                  <span key={p}>
                    {i > 0 && <span className="sep" aria-hidden="true">· </span>}
                    <span className={p === phase ? 'on' : ''} aria-current={p === phase ? 'step' : undefined}>{tc(`phases.${p}`, p)}</span>
                  </span>
                ))}
              </div>
              <LanguagePicker />
            </div>
          </div>
          <nav className="main-nav" aria-label="Main">
            {NAV.map(([to, key]) => (
              <NavLink key={to} to={to} end={to === '/'}>{t(`nav.${key}`)}</NavLink>
            ))}
          </nav>
          {info.draft && <p className="draft-note">{t('common.draftNote')}</p>}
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
          {event.name} · {dates(event.startDate, event.endDate, event.datesLabel)} · <a href={event.officialUrl}>{t('common.officialPage')}</a> · <a href={`mailto:${event.contact.email}`}>{event.contact.email}</a>
        </div>
      </footer>
    </>
  );
}
