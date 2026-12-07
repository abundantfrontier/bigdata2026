import people from '../data/people.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function PersonCard({ p }) {
  const { tc } = useI18n();
  const bio = tc(`people.bios.${p.name}`, p.bio);
  return (
    <article className="card">
      <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '0.6rem' }}>
        <span aria-hidden="true" style={{ width: 52, height: 52, borderRadius: 10, background: 'var(--blue-strong)', color: 'var(--white)', display: 'grid', placeItems: 'center', fontWeight: 800, flex: 'none' }}>{initials(p.name)}</span>
        <div>
          <h3 style={{ margin: 0 }}>{p.name}</h3>
          <div className="type">{tc(`people.roles.${p.role}`, p.role)}</div>
        </div>
      </div>
      <p style={{ color: 'var(--white)', fontSize: '0.95rem' }}>{p.affiliation}</p>
      {bio && <p style={{ margin: 0 }}>{bio}</p>}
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
  const { t } = useI18n();
  return (
    <>
      <h1>{t('people.title')}</h1>
      <Caption>{t('people.caption')}</Caption>
      <Group title={t('people.instructors')} list={people.instructors} />
      <Group title={t('people.organizers')} list={people.organizers} />
      <Group title={t('people.mentors')} list={people.mentors} />
    </>
  );
}
