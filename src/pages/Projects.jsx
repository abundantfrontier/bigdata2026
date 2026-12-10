import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import data from '../data/projects.json';
import event from '../data/event.json';

/**
 * Capstone hackathon projects: #/projects, and #/projects/<id> for one
 * project. Content lives in src/data/projects.json; images in
 * public/projects/<assets>/. Share links point to the static landing pages
 * at <site>/projects/<id>/ (built by vite.config.js), which carry each
 * project's link-preview tags and forward to the section here.
 */
const BASE = import.meta.env.BASE_URL;
const asset = (p, file) => `${BASE}projects/${p.assets}/${file}`;
const shareUrl = (p) => `${event.siteUrl}projects/${p.id}/`;
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const scrollToId = (id, smooth = true) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start', behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
};
const people = (list) => (list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);

export default function Projects() {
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
    <div className="projects-page" lang="en">
      <header id="projects-top" className="proj-hero">
        <span className="eyebrow">{data.subtitle}</span>
        <h1>{data.title}</h1>
        <p className="proj-tagline">{data.tagline}</p>
        <p className="proj-intro">{data.intro}</p>
        <ul className="proj-stats" aria-label="The hackathon in numbers">
          {data.stats.map((s) => (
            <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>
          ))}
        </ul>
      </header>

      <JumpNav active={active} onGo={go} />

      <section className="proj-env" aria-labelledby="env-h">
        <h2 id="env-h">Shared technical environment</h2>
        <p>{data.environment.intro}</p>
        <dl className="spec-bar">
          {data.environment.specs.map((s) => (
            <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
          ))}
        </dl>
      </section>

      {data.projects.map((p, i) => (
        <ProjectSection key={p.id} p={p} flip={i % 2 === 1} prev={data.projects[i - 1]} next={data.projects[i + 1]} onGo={go} />
      ))}
    </div>
  );
}

function JumpNav({ active, onGo }) {
  const ref = useRef(null);
  // Keep the highlighted link visible in the horizontally scrolling bar.
  useEffect(() => {
    const el = ref.current?.querySelector('[aria-current="true"]');
    if (el && ref.current) ref.current.scrollTo({ left: el.offsetLeft - 16, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [active]);
  return (
    <nav className="proj-jump" aria-label="Jump to a project">
      <div className="proj-jump-inner" ref={ref}>
        <a href="#/projects" aria-current={!active ? 'true' : undefined} onClick={(e) => { e.preventDefault(); onGo(''); }}>All Projects</a>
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
            <span className="proj-status">{p.status}</span>
            {p.languages?.map((l) => <span key={l} className="proj-lang" aria-label={l === 'ES' ? 'Spanish' : 'English'}>{l}</span>)}
          </div>
          <h2 id={h}>{p.title}</h2>
          <p className="proj-summary">{p.summary}</p>
          <dl className="proj-facts">
            <div><dt>Proposed by</dt><dd>{people(p.proposers)}</dd></div>
            <div><dt>Team</dt><dd>{p.teamSize} students{p.teamMembers.length ? `: ${people(p.teamMembers)}` : ''}</dd></div>
          </dl>
          <ProjectShare p={p} />
        </div>
      </div>

      <div className="proj-question">
        <span className="proj-q-icon" aria-hidden="true">?</span>
        <div>
          <span className="proj-label">The question we want to answer</span>
          <p>{p.question}</p>
        </div>
      </div>

      {p.notice && <p className="proj-notice" role="note"><strong>Please note:</strong> {p.notice}</p>}

      <div className="proj-cols">
        <div className="proj-block">
          <h3>Project overview</h3>
          <dl className="proj-dl">
            <dt>What the team is building</dt><dd>{p.overview.building}</dd>
            <dt>Who it is for</dt><dd>{p.overview.audience}</dd>
            <dt>The problem</dt><dd>{p.overview.problem}</dd>
            <dt>How the model will be used</dt><dd>{p.overview.use}</dd>
          </dl>
        </div>
        <div className="proj-block">
          <h3>Technical approach</h3>
          <dl className="proj-dl">
            <dt>Training conversation topics</dt>
            <dd><ul>{p.trainingTopics.map((t) => <li key={t}>{t}</li>)}</ul></dd>
            <dt>Data sources</dt>
            <dd><ul>{p.dataSources.map((t) => <li key={t}>{t}</li>)}</ul></dd>
            <dt>Proposed model behavior</dt><dd>{p.behavior}</dd>
            <dt>Fine-tuning or modification approach</dt><dd>{p.approach}</dd>
            <dt>Evaluation</dt><dd>{p.evaluation}</dd>
          </dl>
        </div>
      </div>

      <div className="proj-cols">
        {p.example?.length > 0 && (
          <div className="proj-block">
            <h3>Example of desired model behavior</h3>
            <p className="proj-small">From the team's pitch. This shows what the team wants the model to do; it is not a result from a trained model.</p>
            <div className="chat">
              {p.example.map((m, k) => (
                <div key={k} className={`chat-msg ${m.role}`}>
                  <span className="chat-who">{m.role === 'user' ? 'User' : m.role === 'data' ? 'Data' : 'Model'}</span>
                  {m.code ? <pre><code>{m.text}</code></pre> : <p>{m.text}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="proj-block">
          <h3>Success criteria</h3>
          <p className="proj-success">{p.success}</p>
          <Deliverables p={p} />
        </div>
      </div>

      <PitchSlide p={p} />

      <nav className="proj-pager" aria-label={`More projects`}>
        {prev ? <a href={`#/projects/${prev.id}`} onClick={(e) => { e.preventDefault(); onGo(prev.id); }}>← {prev.shortTitle}</a> : <span />}
        <a href="#/projects" onClick={(e) => { e.preventDefault(); onGo(''); }}>All projects ↑</a>
        {next ? <a href={`#/projects/${next.id}`} onClick={(e) => { e.preventDefault(); onGo(next.id); }}>{next.shortTitle} →</a> : <span />}
      </nav>
    </section>
  );
}

function PitchSlide({ p }) {
  const ref = useRef(null);
  const src = asset(p, 'pitch-slide.webp');
  const alt = `The original pitch slide for ${p.shortTitle}, page ${p.pitchPage} of the project pitches deck.`;
  return (
    <figure className="proj-slide">
      <h3>Original project pitch</h3>
      <button type="button" className="slide-open" onClick={() => ref.current?.showModal()} aria-label={`Enlarge the pitch slide for ${p.shortTitle}`}>
        <img src={src} alt={alt} width="2667" height="1500" loading="lazy" decoding="async" />
      </button>
      <figcaption>
        The original student project pitch, slide {p.pitchPage} of “{data.pitchSource}.”{' '}
        <a href={src} target="_blank" rel="noopener noreferrer">View full size</a> ·{' '}
        <a href={src} download={`${p.id}-pitch-slide.webp`}>Download</a>
      </figcaption>
      <dialog ref={ref} className="lightbox" aria-label={`Pitch slide for ${p.shortTitle}`}
        onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
        <img src={src} alt={alt} />
        <button type="button" className="btn primary lightbox-close" onClick={() => ref.current?.close()} autoFocus>Close</button>
      </dialog>
    </figure>
  );
}

function Deliverables({ p }) {
  const links = p.deliverables || {};
  return (
    <div className="proj-deliv">
      <h4>Project deliverables</h4>
      <ul>
        {data.deliverableTypes.map((d) => (
          <li key={d.key}>
            {links[d.key]
              ? <a href={links[d.key]} target="_blank" rel="noopener noreferrer">{d.label}</a>
              : <><span>{d.label}</span><span className="soon">Forthcoming</span></>}
          </li>
        ))}
      </ul>
    </div>
  );
}

const ICON = {
  share: 'M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
};

function ProjectShare({ p }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menu = useRef(null);
  const url = shareUrl(p);
  const tags = data.hashtags.map((h) => `#${h}`).join(' ');
  const text = `${p.shortTitle}: ${p.summary} · ${data.subtitle} capstone hackathon.`;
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
        Share project
      </button>
      {open && (
        <div className="share-menu" role="group" aria-label={`Share ${p.shortTitle}`}>
          <button type="button" onClick={copy}>{copied ? '✓ Link copied' : 'Copy project link'}</button>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`https://x.com/intent/post?text=${enc(`${text} ${tags}`)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer">X</a>
          <a href={`https://wa.me/?text=${enc(full)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={`mailto:?subject=${enc(`${p.shortTitle} · ${data.subtitle}`)}&body=${enc(full)}`}>Email</a>
          {typeof navigator.share === 'function' && (
            <button type="button" onClick={() => navigator.share({ title: p.shortTitle, text: `${text} ${tags}`, url }).catch(() => {})}>More…</button>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
    </div>
  );
}

