import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import event from '../data/event.json';
import { useI18n } from '../i18n';

/**
 * Button that opens a large QR code in a dialog. With form, the code points
 * to #/survey?form=<form> on the live site; with link, to that URL. With
 * image (a path under public/), that picture is shown instead of a generated code.
 */
export default function QrButton({ form, link, title, image }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const [img, setImg] = useState('');
  const url = link || `${event.siteUrl}#/survey?form=${encodeURIComponent(form)}`;
  const shown = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const id = `qr-title-${(form || link).replace(/[^a-z0-9]+/gi, '-')}`;

  useEffect(() => {
    if (image) { setImg(`${import.meta.env.BASE_URL}${image}`); return; }
    QRCode.toDataURL(url, { margin: 1, width: 1024, errorCorrectionLevel: 'M', color: { dark: '#132B45', light: '#FFFFFF' } })
      .then(setImg)
      .catch(() => setImg(''));
  }, [url, image]);

  const open = () => ref.current?.showModal();
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" className="btn" onClick={open}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={{ marginRight: '0.4rem', verticalAlign: '-3px' }}>
          <path fill="currentColor" d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h2v2h-2zm4 0h4v2h-4zm-4 4h2v4h-2zm4 0h2v2h2v4h-4z" />
        </svg>
        {t('survey.showQr')}
      </button>
      <dialog ref={ref} className="qr-dialog" aria-labelledby={id}
        onClick={(e) => { if (e.target === ref.current) close(); }}>
        <div className="qr-dialog-body">
          <span className="eyebrow">{form ? t('survey.scanToAnswer') : t('qr.scanToOpen')}</span>
          <h2 id={id}>{title}</h2>
          <div className={`qr-box${image ? ' qr-photo' : ''}`}>{img ? <img src={img} alt={t('qr.alt', { url: shown })} /> : <p>{t('qr.making')}</p>}</div>
          <div className="qr-url">{shown}</div>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
            {form && <Link className="btn" to={`/qr?form=${encodeURIComponent(form)}`}>{t('survey.fullScreen')}</Link>}
            <button type="button" className="btn primary" onClick={close} autoFocus>{t('survey.close')}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
