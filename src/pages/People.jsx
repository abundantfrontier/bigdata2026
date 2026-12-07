import people from '../data/people.json';
import { Caption } from '../components/Layout';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function PersonCard({ p }) {
  return (
    <article className="card">
      <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '0.6rem' }}>
        <span aria-hidden="true" style={{ width: 52, height: 52, borderRadius: 10, background: 'var(--blue-strong)', color: 'var(--white)', display: 'grid', placeItems: 'center', fontWeight: 800, flex: 'none' }}>{initials(p.name)}</span>
        <div>
          <h3 style={{ margin: 0 }}>{p.name}</h3>
          <div className="type">{p.role}</div>
        </div>
      </div>
      <p style={{ color: 'var(--white)', fontSize: '0.95rem' }}>{p.affiliation}</p>
      {p.bio && <p style={{ margin: 0 }}>{p.bio}</p>}
    </article>
  );
}

function Group({ title, list }) {
  if (!list?.length) return null;
  return (
    <>
      <div className="section-head"><h2>{title}</h2></div>
      <div className="grid">{list.map((p) => <PersonCard key={p.name} p={p} />)}</div>
    </>
  );
}

export default function People() {
  return (
    <>
      <h1>People</h1>
      <Caption>The team behind the school</Caption>
      <Group title="Instructors" list={people.instructors} />
      <Group title="Organizers" list={people.organizers} />
      <Group title="Mentors" list={people.mentors} />
    </>
  );
}
