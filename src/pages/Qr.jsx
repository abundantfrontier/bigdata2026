import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import event from '../data/event.json';
import survey from '../data/survey.json';
import TokenChips from '../components/TokenChips';
import { useI18n } from '../i18n';

/**
 * Projector page. Examples:
 *   #/qr?form=pre&session=TAG      -> QR to the pre survey
 *   #/qr?form=pulse&session=TAG    -> QR to the end-of-day survey
 *   #/qr?to=get-ready              -> QR to any page of the site
 */
export default function Qr() {
  const { t, tc } = useI18n();
  const [params] = useSearchParams();
  const form = params.get('form');
  const session = params.get('session');
  const to = (params.get('to') || '').replace(/^\/+/, '');
  const [img, setImg] = useState('');

  let path = to ? `#/${to}` : '';
  if (form) {
    const q = new URLSearchParams({ form });
    if (session) q.set('session', session);
    path = `#/survey?${q.toString()}`;
  }
  const url = event.siteUrl + path;
  const shown = url.replace(/^https?:\/\//, '');
  const title = form ? (survey.forms[form] ? tc(`survey.forms.${form}.title`, survey.forms[form].title) : t('survey.title')) : to ? to.replace(/-/g, ' ') : event.shortName;

  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 1024, errorCorrectionLevel: 'M', color: { dark: '#132B45', light: '#FFFFFF' } })
      .then(setImg)
      .catch(() => setImg(''));
  }, [url]);

  return (
    <main className="qr-page">
      <div>
        <span className="eyebrow">Costa Rica Big Data School</span>
        <div style={{ margin: '0.6rem 0 1.2rem', display: 'flex', justifyContent: 'center' }}>
          <TokenChips words={[[{ t: 'Scan', v: 'solid' }], [{ t: 'to', v: 'slate' }], [{ t: 'answer', v: 'cyan' }]]} size="" />
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 3rem)', textTransform: form ? 'none' : 'capitalize', margin: '0 0 0.8rem' }}>{title}</h1>
        <div className="qr-box">{img ? <img src={img} alt={t('qr.alt', { url: shown })} /> : <p style={{ color: '#132B45' }}>{t('qr.making')}</p>}</div>
        <div className="url">{shown}</div>
        <p style={{ marginTop: '1rem' }}><Link to="/">{t('qr.backToSite')}</Link></p>
      </div>
    </main>
  );
}
