import people from '../data/people.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';
import BrandIcon from '../components/BrandIcon';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

const BRAND = { linkedin: 'LinkedIn', x: 'X', github: 'GitHub', orcid: 'ORCID', researchgate: 'ResearchGate', scholar: 'Google Scholar' };

function linkLabel(type, url, t) {
  if (BRAND[type]) return BRAND[type];
  if (type === 'website') return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return t(`people.${type}`);
}

function Links({ p }) {
  const { t } = useI18n();
  if (!p.links?.length) return null;
  return (
    <ul className="person-links" aria-label={t('people.contactLinks', { name: p.name })}>
      {p.links.map((l) => {
        const label = linkLabel(l.type, l.url, t);
        const external = !l.url.startsWith('mailto:');
        return (
          <li key={l.url}>
            <a href={l.url} aria-label={t('people.linkLabel', { label: l.type === 'email' ? `${label}: ${l.url.slice(7)}` : label, name: p.name })}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><BrandIcon type={l.type} /><span>{label}</span></a>
          </li>
        );
      })}
    </ul>
  );
}

function PersonCard({ p }) {
  const { tc } = useI18n();
  const bio = tc(`people.bios.${p.name}`, p.bio);
  return (
    <article className="card">
      <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '0.6rem' }}>
        {p.photo ? (
          <img className="person-photo" src={`${import.meta.env.BASE_URL}people/${p.photo}`} alt="" width="96" height="96" loading="lazy" />
        ) : (
          <span className="person-photo initials" aria-hidden="true">{initials(p.name)}</span>
        )}
        <div>
          <h3 style={{ margin: 0 }}>{p.name}</h3>
          <div className="type">{tc(`people.roles.${p.role}`, p.role)}</div>
        </div>
      </div>
      <p style={{ color: 'var(--white)', fontSize: '0.95rem' }}>{p.affiliation}</p>
      {bio && <p style={{ margin: 0 }}>{bio}</p>}
      <Links p={p} />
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
