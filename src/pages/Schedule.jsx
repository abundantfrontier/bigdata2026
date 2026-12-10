import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import schedule from '../data/schedule.json';
import materials from '../data/materials.json';
import { Caption } from '../components/Layout';
import { ChipList } from '../components/TokenChips';
import { getStatus, formatDayDate } from '../lib/time';
import { useI18n } from '../i18n';

const mats = (id) => materials.decks.filter((m) => m.session === id).length;

export default function Schedule() {
  const { t, tc, st, lang, locale } = useI18n();
  const status = getStatus();
  const currentId = status.state === 'day' ? status.current?.id : null;
  const [params] = useSearchParams();
  const target = params.get('s');
  useEffect(() => {
    if (target) requestAnimationFrame(() => document.getElementById(`s-${target}`)?.scrollIntoView({ block: 'center' }));
  }, [target]);
  return (
    <>
      <h1>{t('schedule.title')}</h1>
      <Caption>{t('schedule.caption')}</Caption>
      {schedule.days.map((day) => (
        <section key={day.day} className="day-block" id={`day-${day.day}`} aria-labelledby={`h-day-${day.day}`}>
          <div className="day-head">
            <h2 id={`h-day-${day.day}`}>{t('schedule.day', { n: day.day, date: formatDayDate(day.date, locale) })}</h2>
            <span className="phase-tag">{tc(`phases.${day.phase}`, day.phase)}</span>
            <span><ChipList items={day.steps.map((x) => tc(`steps.${x}`, x))} /></span>
          </div>
          <p style={{ margin: '0 0 0.6rem' }}>{tc(`days.${day.day}`, day.theme)}</p>
          <ol className="sessions">
            {day.sessions.map((s) => {
              const isNow = s.id === currentId;
              return (
                <li key={s.id} id={`s-${s.id}`} className={`session ${s.type === 'break' ? 'break' : ''} ${isNow ? 'now' : ''} ${s.id === target ? 'target' : ''}`} aria-current={isNow ? 'time' : undefined}>
                  <span className="time">{s.start}–{s.end}</span>
                  <span>
                    <span className="title">{st(s)}</span>
                    {isNow && <span className="now-badge">{t('schedule.nowBadge')}</span>}
                    {s.type !== 'break' && (
                      <span className="meta" style={{ display: 'block' }}>
                        <span className="type">{t(`schedule.types.${s.type}`)}</span>
                        {lang !== 'es' && <>{' · '}<span lang="es">{s.titleEs}</span></>}
                      </span>
                    )}
                    {mats(s.id) > 0 && (
                      <Link className="session-mats" to={`/materials?session=${s.id}`}>{t('schedule.materials', { n: mats(s.id) })}</Link>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}
