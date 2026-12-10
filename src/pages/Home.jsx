import { Link } from 'react-router-dom';
import event from '../data/event.json';
import TokenChips, { HERO_WORDS, ChipList } from '../components/TokenChips';
import { Caption } from '../components/Layout';
import { getStatus, formatDayDate, formatWeekday } from '../lib/time';
import { useI18n } from '../i18n';

function SessionLine({ s, label }) {
  const { st } = useI18n();
  if (!s) return null;
  return (
    <p style={{ margin: '0.2rem 0' }}>
      <strong style={{ color: 'var(--white)' }}>{label}:</strong> {s.start}–{s.end} · {st(s)}
    </p>
  );
}

function TodayCard() {
  const { t, tc, locale } = useI18n();
  const st = getStatus();
  let body;
  if (st.state === 'before') {
    body = (
      <>
        <div className="big">{t('home.startsOn', { date: formatDayDate(st.day.date, locale), time: st.next.start })}</div>
        <p>{t('home.finishSetup')}</p>
        <div className="btn-row"><Link className="btn primary" to="/get-ready">{t('home.getReady')}</Link></div>
      </>
    );
  } else if (st.state === 'after') {
    body = (
      <>
        <div className="big">{t('home.ended')}</div>
        <p>{t('home.endedSub')}</p>
      </>
    );
  } else if (st.state === 'between') {
    body = <div className="big">{t('home.nextDay', { date: formatDayDate(st.day.date, locale), time: st.next.start })}</div>;
  } else {
    const { day, current, next, finished } = st;
    body = (
      <>
        <div className="big">{t('home.dayTitle', { n: day.day, theme: tc(`days.${day.day}`, day.theme) })}</div>
        <div style={{ marginBottom: '0.6rem' }}><ChipList items={day.steps.map((x) => tc(`steps.${x}`, x))} /></div>
        {finished ? (
          <p>{t('home.over')}</p>
        ) : (
          <>
            <SessionLine s={current} label={t('home.now')} />
            <SessionLine s={next} label={t('home.next')} />
          </>
        )}
        <div className="btn-row" style={{ marginTop: '0.8rem' }}>
          <Link className="btn" to="/schedule">{t('home.fullSchedule')}</Link>
          <Link className="btn" to="/survey?form=pulse">{t('home.pulse')}</Link>
        </div>
      </>
    );
  }
  const label = st.state === 'day'
    ? t('home.todayDay', { weekday: formatWeekday(st.day.date, locale), phase: tc(`phases.${st.day.phase}`, st.day.phase) })
    : t('home.today');
  return (
    <section className="card today" aria-labelledby="today-label">
      <div className="label" id="today-label">{label}</div>
      {body}
    </section>
  );
}

export default function Home() {
  const { t, tc, dates } = useI18n();
  return (
    <>
      <section style={{ padding: '1.5rem 0 1rem' }}>
        <img className="hero-img" src={`${import.meta.env.BASE_URL}hero/hero-1200.png`}
          srcSet={`${import.meta.env.BASE_URL}hero/hero-1200.png 1200w, ${import.meta.env.BASE_URL}hero/hero.png 2400w`}
          sizes="(max-width: 1100px) 100vw, 1060px" width="1200" height="450" alt={t('home.heroAlt')} />
        <h1 style={{ margin: 0 }} lang="en"><TokenChips words={HERO_WORDS} size="hero" as="span" label={event.courseTitle} /></h1>
        <p style={{ color: 'var(--white)', fontSize: '1.2rem', margin: '1.2rem 0 0.4rem', fontWeight: 600 }}>{tc('event.tagline', event.tagline)}</p>
        <Caption>{dates(event.startDate, event.endDate, event.datesLabel)} · {event.venue.name}, San José</Caption>
      </section>

      <TodayCard />

      <div className="section-head">
        <span className="eyebrow">{t('home.quickLinks')}</span>
      </div>
      <div className="grid">
        <Link className="card" to="/get-ready" style={{ textDecoration: 'none' }}>
          <h3>{t('home.qGetReadyTitle')}</h3><p style={{ margin: 0 }}>{t('home.qGetReadyText')}</p>
        </Link>
        <Link className="card" to="/schedule" style={{ textDecoration: 'none' }}>
          <h3>{t('home.qScheduleTitle')}</h3><p style={{ margin: 0 }}>{t('home.qScheduleText')}</p>
        </Link>
        <Link className="card" to="/materials" style={{ textDecoration: 'none' }}>
          <h3>{t('home.qSlidesTitle')}</h3><p style={{ margin: 0 }}>{t('home.qSlidesText')}</p>
        </Link>
        <a className="card" href={event.jupyterUrl} style={{ textDecoration: 'none' }}>
          <h3>{t('home.qNotebooksTitle')}</h3><p style={{ margin: 0 }}>{t('home.qNotebooksText')}</p>
        </a>
      </div>

      <div className="section-head">
        <span className="eyebrow">{t('home.aboutEyebrow')}</span>
        <h2>{t('home.aboutHeading')}</h2>
      </div>
      <p>{tc('event.description', event.description)}</p>
      <p>{t('home.aboutBody')}</p>
    </>
  );
}
