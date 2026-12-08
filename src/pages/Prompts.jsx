import { Link, useParams } from 'react-router-dom';
import day1 from '../content/day1-prompts.md?raw';
import day2 from '../content/day2-prompts.md?raw';
import day3 from '../content/day3-prompts.md?raw';
import { useI18n } from '../i18n';
import Share from '../components/Share';
import { Blocks, parse } from '../components/Markdown';

/** Coding assistant challenge handouts, by day. Add a file here for each new day. */
const HANDOUTS = { 1: day1, 2: day2, 3: day3 };

export default function Prompts() {
  const { day } = useParams();
  const { t } = useI18n();
  const md = HANDOUTS[day];
  if (!md) return (<><h1>{t('common.notFound')}</h1><p><Link to="/materials">{t('prompts.back')}</Link></p></>);
  const blocks = parse(md);
  const title = blocks.find((b) => b.type === 'h1')?.text || '';
  return (
    <article className="prompts">
      <p><Link to="/materials">← {t('prompts.back')}</Link></p>
      {t('materials.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('prompts.englishNote')}</p>}
      <div lang="en">
        <Blocks blocks={blocks} notes codeLabel={(lang) => ((lang || 'text') === 'text' ? t('prompts.prompt') : t('prompts.starter'))} />
      </div>
      <Share url={`${window.location.origin}${window.location.pathname}#/prompts/${day}`} title={title} />
    </article>
  );
}
