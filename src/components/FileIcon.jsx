import { useI18n } from '../i18n';

/** File kind from a MIME type and/or file name. */
export function fileKind(mimeType = '', name = '') {
  const m = mimeType.toLowerCase();
  const n = name.toLowerCase();
  if (m === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (m.includes('presentation') || m.includes('powerpoint') || /\.(pptx?|key)$/.test(n)) return 'slides';
  if (m.includes('ipynb') || n.endsWith('.ipynb')) return 'notebook';
  if (m.includes('spreadsheet') || m.includes('excel') || m === 'text/csv' || /\.(xlsx?|csv)$/.test(n)) return 'sheet';
  if (m.includes('document') || m.includes('msword') || m === 'text/plain' || /\.(docx?|txt|md)$/.test(n)) return 'doc';
  if (m.startsWith('video/')) return 'video';
  if (m.startsWith('image/')) return 'image';
  if (m.includes('zip') || m.includes('compressed') || /\.(zip|tar|gz)$/.test(n)) return 'archive';
  if (m.includes('folder')) return 'folder';
  return 'file';
}

const COLORS = {
  pdf: '#F07167', slides: '#F0A43A', doc: '#3BB4E5', sheet: '#06AF6E', notebook: '#F37726', form: '#7248B9',
  video: '#B57EDC', image: '#B57EDC', archive: '#A7B3C2', link: '#06AF6E', folder: '#A7B3C2', file: '#A7B3C2',
};

function Glyph({ kind }) {
  // Simple 24px line glyphs drawn inside a page shape.
  switch (kind) {
    case 'slides':
      return <><rect x="7" y="10" width="10" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M12 17v2" stroke="currentColor" strokeWidth="1.6" /></>;
    case 'sheet':
      return <path d="M7 11h10M7 14.5h10M7 18h10M11 10v9" stroke="currentColor" strokeWidth="1.4" fill="none" />;
    case 'doc':
      return <path d="M7 11h10M7 14h10M7 17h6" stroke="currentColor" strokeWidth="1.6" fill="none" />;
    case 'notebook':
      return <><circle cx="12" cy="14.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 10.5c2.5-1.6 5.5-1.6 8 0M8 18.5c2.5 1.6 5.5 1.6 8 0" stroke="currentColor" strokeWidth="1.2" fill="none" /></>;
    case 'form':
      return <><circle cx="8.3" cy="11.5" r="0.9" fill="currentColor" /><circle cx="8.3" cy="14.8" r="0.9" fill="currentColor" /><circle cx="8.3" cy="18.1" r="0.9" fill="currentColor" /><path d="M10.5 11.5h6M10.5 14.8h6M10.5 18.1h6" stroke="currentColor" strokeWidth="1.5" fill="none" /></>;
    case 'video':
      return <path d="M10 10.5v8l6.5-4z" fill="currentColor" />;
    case 'image':
      return <><circle cx="9.5" cy="11.5" r="1.4" fill="currentColor" /><path d="M6.5 18.5l3.5-4 2.5 2.5 2-2 3 3.5z" fill="currentColor" /></>;
    case 'archive':
      return <path d="M12 9v1.5M12 12v1.5M12 15v1.5M10.5 17.5h3v2h-3z" stroke="currentColor" strokeWidth="1.4" fill="none" />;
    case 'link':
      return <path d="M9 16l6-6M11 10h4v4M8.5 12.5v4.5h4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'pdf':
      return <text x="12" y="17.8" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="currentColor" fontFamily="Arial, sans-serif">PDF</text>;
    default:
      return <path d="M7 12h10M7 15.5h10" stroke="currentColor" strokeWidth="1.6" fill="none" />;
  }
}

/** Icon plus a visible type label ("PDF", "Slides"...). */
export default function FileIcon({ kind, label }) {
  const { t } = useI18n();
  const color = COLORS[kind] || COLORS.file;
  return (
    <span className="file-icon" style={{ color }}>
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        {kind === 'folder' ? (
          <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        ) : (
          <>
            <path d="M5 3.5A1.5 1.5 0 0 1 6.5 2H14l5 5v13.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20.5z" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M14 2v5h5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <Glyph kind={kind} />
          </>
        )}
      </svg>
      <span className="file-kind">{label || t(`materials.types.${kind}`)}</span>
    </span>
  );
}
