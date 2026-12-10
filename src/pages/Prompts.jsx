import { Link, useParams } from 'react-router-dom';
import day1 from '../content/day1-prompts.md?raw';
import day2 from '../content/day2-prompts.md?raw';
import day3 from '../content/day3-prompts.md?raw';
import { useI18n } from '../i18n';
import Share from '../components/Share';
import { Blocks, parse } from '../components/Markdown';

/** Coding assistant challenge handouts, by day. Add a file here for each new day. */
const HANDOUTS = { 1: ['day1-prompts', day1], 2: ['day2-prompts', day2], 3: ['day3-prompts', day3] };

export default function Prompts() {
  const { day } = useParams();
  const { t, lang, md: localMd } = useI18n();
  const handout = HANDOUTS[day];
  if (!handout) return (<><h1>{t('common.notFound')}</h1><p><Link to="/materials">{t('prompts.back')}</Link></p></>);
  const page = localMd(...handout);
  const blocks = parse(page.text);
  const title = blocks.find((b) => b.type === 'h1')?.text || '';
  return (
    <article className="prompts">
      <p><Link to="/materials">← {t('prompts.back')}</Link></p>
      {lang !== 'en' && page.lang === 'en' && t('prompts.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('prompts.englishNote')}</p>}
      <div lang={page.lang}>
        <Blocks blocks={blocks} notes codeLabel={(lang) => ((lang || 'text') === 'text' ? t('prompts.prompt') : t('prompts.starter'))} />
      </div>
      <Share url={`${window.location.origin}${window.location.pathname}#/prompts/${day}`} title={title} />
    </article>
  );
}

/** #/prompts: every day's handout. */
export function PromptsIndex() {
  const { t, lang, md: localMd } = useI18n();
  return (
    <>
      <h1>{t('prompts.indexTitle')}</h1>
      <p>{t('prompts.indexIntro')}</p>
      <div className="grid">
        {Object.entries(HANDOUTS).map(([day, handout]) => {
          const page = localMd(...handout);
          const blocks = parse(page.text);
          const title = blocks.find((b) => b.type === 'h1')?.text || '';
          const intro = blocks.filter((b) => b.type === 'p').map((b) => b.lines.join(' ')).find((x) => x.length > 80) || '';
          return (
            <article key={day} className="card file-card" lang={page.lang}>
              <h3><Link to={`/prompts/${day}`}>{title}</Link></h3>
              {intro && <p className="file-meta">{intro.replace(/\*\*/g, '')}</p>}
              <Link className="btn primary" to={`/prompts/${day}`} lang={lang}>{t('prompts.open')}</Link>
            </article>
          );
        })}
      </div>
      <p><Link to="/materials">← {t('prompts.back')}</Link></p>
    </>
  );
}
