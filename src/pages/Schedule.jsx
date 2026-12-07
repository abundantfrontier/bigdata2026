import schedule from '../data/schedule.json';
import { Caption } from '../components/Layout';
import { ChipList } from '../components/TokenChips';
import { getStatus, formatDayDate } from '../lib/time';

const TYPE_LABEL = {
  lecture: 'Live coding',
  handson: 'Hands-on',
  team: 'Team work',
  presentation: 'Presentations',
  general: 'Plenary',
};

export default function Schedule() {
  const st = getStatus();
  const currentId = st.state === 'day' ? st.current?.id : null;
  return (
    <>
      <h1>Schedule</h1>
      <Caption>All times are Costa Rica time (UTC−6). Mornings are live coding. Afternoons are hands-on.</Caption>
      {schedule.days.map((day) => (
        <section key={day.day} className="day-block" id={`day-${day.day}`} aria-labelledby={`h-day-${day.day}`}>
          <div className="day-head">
            <h2 id={`h-day-${day.day}`}>Day {day.day} · {formatDayDate(day.date)}</h2>
            <span className="phase-tag">{day.phase}</span>
            <ChipList items={day.steps} />
          </div>
          <p style={{ margin: '0 0 0.6rem' }}>{day.theme}</p>
          <ol className="sessions">
            {day.sessions.map((s) => {
              const isNow = s.id === currentId;
              return (
                <li key={s.id} className={`session ${s.type === 'break' ? 'break' : ''} ${isNow ? 'now' : ''}`} aria-current={isNow ? 'time' : undefined}>
                  <span className="time">{s.start}–{s.end}</span>
                  <span>
                    <span className="title">{s.title}</span>
                    {isNow && <span className="now-badge">NOW</span>}
                    {s.type !== 'break' && (
                      <span className="meta" style={{ display: 'block' }}>
                        <span className="type">{TYPE_LABEL[s.type] || s.type}</span>
                        {' · '}<span lang="es">{s.titleEs}</span>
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
