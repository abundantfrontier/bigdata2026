import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import projectsData from '../data/projects.json';
import teamsData from '../data/project-teams.json';
import skillsData from '../data/project-skills.json';
import BrandIcon from '../components/BrandIcon';
import event from '../data/event.json';
import { useI18n } from '../i18n';

/**
 * Capstone hackathon projects: #/projects, and #/projects/<id> for one
 * project. Content lives in src/data/projects.json; images in
 * public/projects/<assets>/. Share links point to the static landing pages
 * at <site>/projects/<id>/ (built by vite.config.js), which carry each
 * project's link-preview tags and forward to the section here.
 * Team details (name, logo, song, members, links, final question) come from
 * the deliverables form via scripts/project_sync.py → project-teams.json.
 * Skills are in project-skills.json, in English in every language (LinkedIn's names).
 */
const BASE = import.meta.env.BASE_URL;
const asset = (p, file) => `${BASE}projects/${p.assets}/${file}`;
const shareUrl = (p) => `${event.siteUrl}projects/${p.id}/`;
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const scrollToId = (id, smooth = true) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start', behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
};
/** projects.json in the current language. */
const useData = () => { const { td } = useI18n(); return td('projects', projectsData); };
/** The project with its team's form answers laid over it. */
const useTeam = (p) => { const { td } = useI18n(); return td('project-teams', teamsData)[p.id]; };

export default function Projects() {
  const { t } = useI18n();
  const data = useData();
  const { id } = useParams();
  const navigate = useNavigate();
  const [active, setActive] = useState(id || '');

  // Opened at #/projects/<id>: go to that project.
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => scrollToId(id, false), 60);
    return () => clearTimeout(t);
  }, [id]);

  // Highlight the project in view.
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (seen[0]) setActive(seen[0].target.id);
    }, { rootMargin: '-35% 0px -55% 0px' });
    data.projects.forEach((p) => { const el = document.getElementById(p.id); if (el) obs.observe(el); });
    const top = document.getElementById('projects-top');
    const topObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(''); }, { rootMargin: '0px 0px -60% 0px' });
    if (top) topObs.observe(top);
    return () => { obs.disconnect(); topObs.disconnect(); };
  }, []);

  const go = (pid) => {
    navigate(pid ? `/projects/${pid}` : '/projects', { replace: true });
    scrollToId(pid || 'projects-top');
  };

  return (
    <div className="projects-page">
      <header id="projects-top" className="proj-hero">
        <span className="eyebrow">{data.subtitle}</span>
        <h1>{data.title}</h1>
        <p className="proj-tagline">{data.tagline}</p>
        <p className="proj-intro">{data.intro}</p>
        <ul className="proj-stats" aria-label={t('projects.inNumbers')}>
          {data.stats.map((s) => (
            <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>
          ))}
        </ul>
      </header>

      <JumpNav active={active} onGo={go} />

      <section className="proj-env" aria-labelledby="env-h">
        <h2 id="env-h">{t('projects.environment')}</h2>
        <p>{data.environment.intro}</p>
        <dl className="spec-bar">
          {data.environment.specs.map((s) => (
            <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
          ))}
        </dl>
      </section>

      <section id="shared-skills" className="proj-shared-skills" aria-labelledby="skills-h">
        <h2 id="skills-h">{t('projects.sharedSkills')}</h2>
        <p>{t('projects.sharedSkillsNote')}</p>
        <SkillList skills={skillsData.shared} />
      </section>

      {data.projects.map((p, i) => (
        <ProjectSection key={p.id} p={p} flip={i % 2 === 1} prev={data.projects[i - 1]} next={data.projects[i + 1]} onGo={go} />
      ))}
    </div>
  );
}

function JumpNav({ active, onGo }) {
  const { t } = useI18n();
  const data = useData();
  const ref = useRef(null);
  // Keep the highlighted link visible in the horizontally scrolling bar.
  useEffect(() => {
    const el = ref.current?.querySelector('[aria-current="true"]');
    if (el && ref.current) ref.current.scrollTo({ left: el.offsetLeft - 16, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [active]);
  return (
    <nav className="proj-jump" aria-label={t('projects.jumpTo')}>
      <div className="proj-jump-inner" ref={ref}>
        <a href="#/projects" aria-current={!active ? 'true' : undefined} onClick={(e) => { e.preventDefault(); onGo(''); }}>{t('projects.all')}</a>
        {data.projects.map((p) => (
          <a key={p.id} href={`#/projects/${p.id}`} style={{ '--accent': p.theme.accent, '--accent-text': p.theme.text }}
            aria-current={active === p.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); onGo(p.id); }}>
            {p.shortTitle}
          </a>
        ))}
      </div>
    </nav>
  );
}

function ProjectSection({ p, flip, prev, next, onGo }) {
  const { t, list } = useI18n();
  const team = useTeam(p);
  const style = { '--accent': p.theme.accent, '--accent-text': p.theme.text, '--accent-soft': p.theme.soft, '--accent-2': p.theme.second || p.theme.accent };
  const h = `${p.id}-title`;
  return (
    <section id={p.id} className="proj" style={style} aria-labelledby={h}>
      <div className={`proj-banner${flip ? ' flip' : ''}`}>
        <div className="proj-art">
          <img src={asset(p, 'artwork.webp')} alt={p.artworkAlt} width="764" height="422" loading="lazy" decoding="async" />
        </div>
        <div className="proj-banner-text">
          <div className="proj-tags">
            <span className="proj-cat">{p.category}</span>
            <span className="proj-status">{team ? t('projects.submitted') : p.status}</span>
            {p.languages?.map((l) => <span key={l} className="proj-lang" aria-label={t(l === 'ES' ? 'projects.spanish' : 'projects.english')}>{l}</span>)}
          </div>
          <h2 id={h}>{p.title}</h2>
          <p className="proj-summary">{p.summary}</p>
          <dl className="proj-facts">
            <div><dt>{t('projects.proposedBy')}</dt><dd>{list(team?.proposers || p.proposers)}</dd></div>
            <div><dt>{t('projects.team')}</dt><dd>{team
              ? `${team.teamName ? `${team.teamName} · ` : ''}${t('projects.students', { n: team.members.length })}`
              : <>{t('projects.students', { n: p.teamSize })}{p.teamMembers.length ? `: ${list(p.teamMembers)}` : ''}</>}</dd></div>
          </dl>
          <ProjectShare p={p} />
        </div>
      </div>

      <div className="proj-question">
        <span className="proj-q-icon" aria-hidden="true">?</span>
        <div>
          <span className="proj-label">{t('projects.question')}</span>
          <p>{team?.question || p.question}</p>
        </div>
      </div>

      {team && <TeamPanel p={p} team={team} />}

      {p.notice && <p className="proj-notice" role="note"><strong>{t('projects.note')}</strong> {p.notice}</p>}

      <div className="proj-cols">
        <div className="proj-block">
          <h3>{t('projects.overview')}</h3>
          <dl className="proj-dl">
            <dt>{t('projects.building')}</dt><dd>{p.overview.building}</dd>
            <dt>{t('projects.audience')}</dt><dd>{p.overview.audience}</dd>
            <dt>{t('projects.problem')}</dt><dd>{p.overview.problem}</dd>
            <dt>{t('projects.use')}</dt><dd>{p.overview.use}</dd>
          </dl>
        </div>
        <div className="proj-block">
          <h3>{t('projects.technical')}</h3>
          <dl className="proj-dl">
            <dt>{t('projects.topics')}</dt>
            <dd><ul>{p.trainingTopics.map((x) => <li key={x}>{x}</li>)}</ul></dd>
            <dt>{t('projects.sources')}</dt>
            <dd><ul>{p.dataSources.map((x) => <li key={x}>{x}</li>)}</ul></dd>
            <dt>{t('projects.behavior')}</dt><dd>{p.behavior}</dd>
            <dt>{t('projects.approach')}</dt><dd>{p.approach}</dd>
            <dt>{t('projects.evaluation')}</dt><dd>{p.evaluation}</dd>
          </dl>
        </div>
      </div>

      <div className="proj-cols">
        {p.example?.length > 0 && (
          <div className="proj-block">
            <h3>{t('projects.example')}</h3>
            <p className="proj-small">{t('projects.exampleNote')}</p>
            <div className="chat">
              {p.example.map((m, k) => (
                <div key={k} className={`chat-msg ${m.role}`}>
                  <span className="chat-who">{t(`projects.who.${m.role}`)}</span>
                  {m.code ? <pre><code>{m.text}</code></pre> : <p>{m.text}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="proj-block">
          <h3>{t('projects.success')}</h3>
          <p className="proj-success">{p.success}</p>
          <Deliverables p={p} team={team} />
        </div>
      </div>

      <ProjectSkills p={p} />

      <PitchSlide p={p} />

      <nav className="proj-pager" aria-label={t('projects.more')}>
        {prev ? <a href={`#/projects/${prev.id}`} onClick={(e) => { e.preventDefault(); onGo(prev.id); }}>← {prev.shortTitle}</a> : <span />}
        <a href="#/projects" onClick={(e) => { e.preventDefault(); onGo(''); }}>{t('projects.allUp')}</a>
        {next ? <a href={`#/projects/${next.id}`} onClick={(e) => { e.preventDefault(); onGo(next.id); }}>{next.shortTitle} →</a> : <span />}
      </nav>
    </section>
  );
}

function SkillList({ skills }) {
  return <ul className="skill-list" lang="en">{skills.map((s) => <li key={s}>{s}</li>)}</ul>;
}

/** The skills this project's team used, with a link up to the ones every team used. */
function ProjectSkills({ p }) {
  const { t, tx } = useI18n();
  const skills = skillsData.projects[p.id];
  if (!skills?.length) return null;
  const toShared = (e) => { e.preventDefault(); scrollToId('shared-skills'); };
  return (
    <div className="proj-block proj-skills">
      <h3>{t('projects.skills')}</h3>
      <SkillList skills={skills} />
      <p className="proj-skills-plus">
        {tx('projects.skillsPlus', { link: <a href="#/projects" onClick={toShared}>{t('projects.skillsPlusLink')}</a> })}
      </p>
    </div>
  );
}

function PitchSlide({ p }) {
  const { t } = useI18n();
  const data = useData();
  const ref = useRef(null);
  const src = asset(p, 'pitch-slide.webp');
  const alt = t('projects.slideAlt', { name: p.shortTitle, n: p.pitchPage });
  return (
    <figure className="proj-slide">
      <h3>{t('projects.pitch')}</h3>
      <button type="button" className="slide-open" onClick={() => ref.current?.showModal()} aria-label={t('projects.enlarge', { name: p.shortTitle })}>
        <img src={src} alt={alt} width="2667" height="1500" loading="lazy" decoding="async" />
      </button>
      <figcaption>
        {t('projects.slideCaption', { n: p.pitchPage, deck: data.pitchSource })}{' '}
        <a href={src} target="_blank" rel="noopener noreferrer">{t('projects.fullSize')}</a> ·{' '}
        <a href={src} download={`${p.id}-pitch-slide.webp`}>{t('projects.download')}</a>
      </figcaption>
      <dialog ref={ref} className="lightbox" aria-label={t('projects.slideLabel', { name: p.shortTitle })}
        onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
        <img src={src} alt={alt} />
        <button type="button" className="btn primary lightbox-close" onClick={() => ref.current?.close()} autoFocus>{t('projects.close')}</button>
      </dialog>
    </figure>
  );
}

const DELIV_ICON = { github: 'github', model: 'huggingface' };
const SITES = { github: 'GitHub', huggingface: 'Hugging Face', linkedin: 'LinkedIn' };

/** The team from the deliverables form: logo, name, theme song and members' profile links. */
function TeamPanel({ p, team }) {
  const { t } = useI18n();
  return (
    <div className="proj-team">
      {team.logo && (
        <img className="proj-team-logo" src={asset(p, team.logo)} width="512" height="512" loading="lazy" decoding="async"
          alt={t('projects.teamLogo', { team: team.teamName || p.shortTitle })} />
      )}
      <div className="proj-team-body">
        <span className="proj-label">{t('projects.theTeam')}</span>
        {team.teamName && <h3>{team.teamName}</h3>}
        {team.song?.title && (
          <p className="proj-song">
            <span aria-hidden="true">♪ </span>{t('projects.themeSong')}:{' '}
            {team.song.url ? <a href={team.song.url} target="_blank" rel="noopener noreferrer">{team.song.title}</a> : team.song.title}
          </p>
        )}
        <ul className="proj-members">
          {team.members.map((m) => (
            <li key={m.name}>
              <span className="proj-member-name">{m.name}</span>
              <span className="proj-member-links">
                {Object.keys(SITES).filter((k) => m[k]).map((k) => (
                  <a key={k} href={m[k]} target="_blank" rel="noopener noreferrer" title={SITES[k]}
                    aria-label={t('projects.onSite', { name: m.name, site: SITES[k] })}>
                    <BrandIcon type={k} size={18} />
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Deliverables({ p, team }) {
  const { t } = useI18n();
  const data = useData();
  const links = { ...(p.deliverables || {}), ...(team?.repo ? { github: team.repo } : {}), ...(team?.model ? { model: team.model } : {}) };
  return (
    <div className="proj-deliv">
      <h4>{t('projects.deliverables')}</h4>
      <div className="btn-row proj-deliv-btns">
        {data.deliverableTypes.map((d) => (links[d.key]
          ? <a key={d.key} className="btn proj-deliv-btn" href={links[d.key]} target="_blank" rel="noopener noreferrer">
              <BrandIcon type={DELIV_ICON[d.key] || 'website'} size={20} />{d.label}
            </a>
          : <span key={d.key} className="btn proj-deliv-btn is-soon" aria-disabled="true">
              <BrandIcon type={DELIV_ICON[d.key] || 'website'} size={20} />{d.label}<span className="soon">{t('projects.soon')}</span>
            </span>))}
      </div>
    </div>
  );
}

const ICON = {
  share: 'M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
};

function ProjectShare({ p }) {
  const { t } = useI18n();
  const data = useData();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menu = useRef(null);
  const url = shareUrl(p);
  const tags = data.hashtags.map((h) => `#${h}`).join(' ');
  const text = t('projects.shareText', { name: p.shortTitle, summary: p.summary, event: data.subtitle });
  const full = `${text}\n${url}\n${tags}`;
  const enc = encodeURIComponent;

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!menu.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  async function copy() {
    try { await navigator.clipboard.writeText(url); } catch {
      const el = document.createElement('textarea'); el.value = url; document.body.appendChild(el); el.select(); document.execCommand('copy'); el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function onShare() {
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      navigator.share({ title: p.shortTitle, text: `${text} ${tags}`, url }).catch(() => {});
    } else setOpen((o) => !o);
  }

  return (
    <div className="proj-share" ref={menu}>
      <button type="button" className="btn primary" aria-expanded={open} aria-haspopup="true" onClick={onShare}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={ICON.share} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {t('projects.share')}
      </button>
      {open && (
        <div className="share-menu" role="group" aria-label={t('projects.shareLabel', { name: p.shortTitle })}>
          <button type="button" onClick={copy}>{copied ? `✓ ${t('projects.copied')}` : t('projects.copy')}</button>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`https://x.com/intent/post?text=${enc(`${text} ${tags}`)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer">X</a>
          <a href={`https://wa.me/?text=${enc(full)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={`mailto:?subject=${enc(`${p.shortTitle} · ${data.subtitle}`)}&body=${enc(full)}`}>{t('projects.email')}</a>
          {typeof navigator.share === 'function' && (
            <button type="button" onClick={() => navigator.share({ title: p.shortTitle, text: `${text} ${tags}`, url }).catch(() => {})}>{t('projects.moreShare')}</button>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite">{copied ? t('projects.copied') : ''}</span>
    </div>
  );
}

