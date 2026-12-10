import event from '../data/event.json';
import partners from '../data/partners.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';

function OrgList({ list }) {
  return (
    <ul>
      {list.map((o) => (
        <li key={o.name}>
          {o.url ? <a href={o.url}>{o.name}</a> : <strong style={{ color: 'var(--white)' }}>{o.name}</strong>}
          {o.fullName && o.fullName !== o.name ? ` (${o.fullName})` : ''}
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  const { t, tc } = useI18n();
  return (
    <>
      <h1>{t('about.title')}</h1>
      <Caption>{event.name} · {tc('event.edition', event.edition)}</Caption>
      <p>{t('about.body')}</p>
      <p><a href={event.officialUrl}>{t('about.official')}</a></p>

      <div className="section-head"><h2>{t('about.hosts')}</h2></div>
      <OrgList list={partners.hosts} />

      <div className="section-head"><h2>{t('about.partners')}</h2></div>
      <OrgList list={partners.partners} />

      <div className="section-head"><h2>{t('about.contact')}</h2></div>
      <div className="card">
        <dl className="kv">
          <dt>{t('about.email')}</dt><dd><a href={`mailto:${event.contact.email}`}>{event.contact.email}</a></dd>
          <dt>{t('about.phone')}</dt><dd><a href={`tel:${event.contact.phone.replace(/[^+\d]/g, '')}`}>{event.contact.phone}</a></dd>
          <dt>{t('about.place')}</dt><dd>{event.venue.name}, {event.venue.building}, {event.venue.address}</dd>
        </dl>
      </div>
    </>
  );
}
