import { Link, useParams } from 'react-router-dom';
import sprint from '../content/day4-sprint.md?raw';
import topicWorksheet from '../content/day4-topic-worksheet.md?raw';
import datasetGuide from '../content/day4-dataset-guide.md?raw';
import collaboratorPrompt from '../content/day4-collaborator-prompt.md?raw';
import examplePlan from '../content/day4-example-plan.md?raw';
import { useI18n } from '../i18n';
import Share from '../components/Share';
import { Blocks, parse } from '../components/Markdown';

/** Guides shown as pages at #/docs/<slug>. Add a file here, then list it in materials.json with page "docs/<slug>". */
const DOCS = {
  'fine-tuning-sprint': sprint,
  'topic-worksheet': topicWorksheet,
  'dataset-guide': datasetGuide,
  'collaborator-prompt': collaboratorPrompt,
  'example-plan': examplePlan,
};

/** Drop the Drive export's "Date · @Name" byline mention marker. */
const tidy = (md) => md.replace(/^(\w{3} \d{1,2}, \d{4} · )@/m, '$1');

export default function Doc() {
  const { slug } = useParams();
  const { t } = useI18n();
  const md = DOCS[slug];
  if (!md) return (<><h1>{t('common.notFound')}</h1><p><Link to="/materials">{t('prompts.back')}</Link></p></>);
  const blocks = parse(tidy(md));
  const title = blocks.find((b) => b.type === 'h1')?.text || '';
  return (
    <article className="prompts doc">
      <p><Link to="/materials">← {t('prompts.back')}</Link></p>
      {t('materials.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('prompts.englishNote')}</p>}
      <div lang="en">
        <Blocks blocks={blocks} codeLabel={(lang) => (!lang || lang === 'text' ? t('prompts.copyText') : lang)} />
      </div>
      <Share url={`${window.location.origin}${window.location.pathname}#/docs/${slug}`} title={title.replace(/[*`]/g, '')} />
    </article>
  );
}
