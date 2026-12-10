import { useState } from 'react';
import { useI18n } from '../i18n';

const canNativeShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';

const Icon = {
  share: <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  whatsapp: <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm4.6 12.6c-.2.6-1.1 1.1-1.6 1.2-.4.1-1 .1-1.6-.1a13 13 0 0 1-5.4-4.6c-.4-.6-.9-1.6-.9-2.6s.5-1.5.7-1.7c.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4l.7 1.6c.1.1.1.3 0 .4l-.3.5-.3.3c-.1.1-.2.3-.1.5.3.5.7 1.1 1.2 1.5.7.6 1.2.8 1.5.9.2.1.3.1.4-.1l.6-.8c.2-.2.3-.2.5-.1l1.5.7c.2.1.4.2.4.3.1.1.1.6-.1 1.2Z" fill="currentColor" />,
  email: <><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></>,
};

function Svg({ name }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">{Icon[name]}</svg>;
}

/**
 * Share a link. Phones get the system share sheet; elsewhere Copy link,
 * WhatsApp and Email.
 */
export default function Share({ url, title, compact }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const text = t('materials.shareText', { title });

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (compact) {
    // One small icon button: the share sheet on phones, otherwise copy the link.
    const label = copied ? t('materials.copied') : t('materials.shareItem', { title });
    return (
      <div className="share-row compact">
        <button type="button" className="share-btn icon-only" aria-label={label} title={label}
          onClick={() => (canNativeShare() ? navigator.share({ title, text, url }).catch(() => {}) : copy())}>
          <Svg name={copied ? 'check' : 'share'} />
        </button>
        <span className="sr-only" aria-live="polite">{copied ? t('materials.copied') : ''}</span>
      </div>
    );
  }
  if (canNativeShare()) {
    return (
      <div className="share-row">
        <button type="button" className="share-btn" onClick={() => navigator.share({ title, text, url }).catch(() => {})}>
          <Svg name="share" /><span>{t('materials.share')}</span>
        </button>
      </div>
    );
  }
  return (
    <div className="share-row">
      <button type="button" className="share-btn" onClick={copy}>
        <Svg name={copied ? 'check' : 'link'} /><span>{copied ? t('materials.copied') : t('materials.copyLink')}</span>
      </button>
      <a className="share-btn icon-only" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer"
        aria-label={t('materials.shareWhatsapp', { title })} title="WhatsApp">
        <Svg name="whatsapp" />
      </a>
      <a className="share-btn icon-only" href={`mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`}
        aria-label={t('materials.shareEmail', { title })} title={t('materials.email')}>
        <Svg name="email" />
      </a>
      <span className="sr-only" aria-live="polite">{copied ? t('materials.copied') : ''}</span>
    </div>
  );
}
