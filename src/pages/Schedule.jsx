import schedule from '../data/schedule.json';
import { Caption } from '../components/Layout';
import { ChipList } from '../components/TokenChips';
import { getStatus, formatDayDate } from '../lib/time';
import { useI18n } from '../i18n';

export default function Schedule() {
  const { t, tc, st, lang, locale } = useI18n();
  const status = getStatus();
  const currentId = status.state === 'day' ? status.current?.id : null;
  return (
    <>
      <h1>{t('schedule.title')}</h1>
      <Caption>{t('schedule.caption')}</Caption>
      {schedule.days.map((day) => (
        <section key={day.day} className="day-block" id={`day-${day.day}`} aria-labelledby={`h-day-${day.day}`}>
          <div className="day-head">
            <h2 id={`h-day-${day.day}`}>{t('schedule.day', { n: day.day, date: formatDayDate(day.date, locale) })}</h2>
            <span className="phase-tag" lang="en">{day.phase}</span>
            <span lang="en"><ChipList items={day.steps} /></span>
          </div>
          <p style={{ margin: '0 0 0.6rem' }}>{tc(`days.${day.day}`, day.theme)}</p>
          <ol className="sessions">
            {day.sessions.map((s) => {
              const isNow = s.id === currentId;
              return (
                <li key={s.id} className={`session ${s.type === 'break' ? 'break' : ''} ${isNow ? 'now' : ''}`} aria-current={isNow ? 'time' : undefined}>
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
