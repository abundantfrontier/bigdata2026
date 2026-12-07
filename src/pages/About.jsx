import event from '../data/event.json';
import partners from '../data/partners.json';
import { Caption } from '../components/Layout';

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
  return (
    <>
      <h1>About</h1>
      <Caption>{event.name} · {event.edition}</Caption>
      <p>The Costa Rica Big Data School is a yearly school for students, teachers and researchers from Costa Rica's public universities. This year it has five days on generative AI.</p>
      <p><a href={event.officialUrl}>Official event page (Spanish)</a></p>

      <div className="section-head"><h2>Hosts</h2></div>
      <OrgList list={partners.hosts} />

      <div className="section-head"><h2>Partners</h2></div>
      <OrgList list={partners.partners} />

      <div className="section-head"><h2>Contact</h2></div>
      <div className="card">
        <dl className="kv">
          <dt>Email</dt><dd><a href={`mailto:${event.contact.email}`}>{event.contact.email}</a></dd>
          <dt>Phone</dt><dd><a href={`tel:${event.contact.phone.replace(/[^+\d]/g, '')}`}>{event.contact.phone}</a></dd>
          <dt>Place</dt><dd>{event.venue.name}, {event.venue.building}, {event.venue.address}</dd>
        </dl>
      </div>
    </>
  );
}
