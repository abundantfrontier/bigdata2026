/**
 * Rounded "token" chips, the deck's signature motif.
 * words: array of words; each word is an array of tokens { t, v }
 * where v is 'solid' | 'cyan' | 'slate' | 'orange' | 'plain'.
 * Screen readers get the plain words (aria-label), not the pieces.
 */
export default function TokenChips({ words, size = '', as: Tag = 'div', label }) {
  const text = label || words.map((w) => w.map((t) => t.t).join('')).join(' ');
  return (
    <Tag className={`chips ${size}`}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span className="chip-group" key={i} aria-hidden="true">
          {w.map((tok, j) => (
            <span key={j} className={`chip ${tok.v || 'cyan'}`}>{tok.t}</span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

export const HERO_WORDS = [
  [{ t: 'From', v: 'solid' }],
  [{ t: 'Token', v: 'cyan' }, { t: 's', v: 'orange' }],
  [{ t: 'to', v: 'slate' }],
  [{ t: 'Infer', v: 'green' }, { t: 'ence', v: 'cyan' }],
];

/** Small single-chip list, e.g. the day's steps. */
export function ChipList({ items, variants = ['solid', 'cyan', 'slate', 'orange'] }) {
  if (!items?.length) return null;
  return (
    <ul className="chips small" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {items.map((t, i) => (
        <li key={t} className={`chip ${variants[i % variants.length]}`}>{t}</li>
      ))}
    </ul>
  );
}
