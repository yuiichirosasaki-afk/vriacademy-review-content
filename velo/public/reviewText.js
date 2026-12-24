// public/reviewText.js
// Styled HTML for the Wix text elements of the item pages (article, event, press release).
// Article text sits in Wix text elements, not in <review-ui>, so that it is in the server-rendered page.
import { esc } from 'public/reviewShared.js';

export const NAVY = '#0F1B4C';
export const ACCENT = '#0A4FE0';
export const TEXT = '#243047';
export const BODY = '#3B4659';
export const MUTED = '#5B6475';
export const SUB = '#6B7280';
export const SERIF = "font-family:'Source Serif 4',Georgia,serif";
export const SANS = "font-family:'IBM Plex Sans',system-ui,sans-serif";

// mobile: true on Wix's mobile site (about 320 px wide), which gets smaller type.
export function styler(mobile) {
  const S = (desk, mob) => (mobile ? mob : desk);
  const gap = (px) => `<p style="font-size:${px}px; line-height:1"><span>&nbsp;</span></p>`;
  const kicker = (text, color) => `<h2 style="font-size:12px; letter-spacing:0.1em; line-height:1.4"><span style="${SANS}; color:${color || NAVY}"><strong>${text}</strong></span></h2>${gap(5)}`;
  const note = (html) => `<p style="font-size:12px; line-height:1.55"><span style="${SANS}; color:${SUB}">${html}</span></p>`;
  const link = (href, text, color) => `<a href="${esc(href)}"><span style="color:${color || MUTED}">${esc(text)}</span></a>`;
  const outLink = (href, text, rel) => `<a href="${esc(href)}" target="_blank" rel="${rel || 'noopener nofollow'}"><span style="color:${ACCENT}"><u>${esc(text)}</u></span></a>`;
  const crumbs = (parts) => `<p style="font-size:12px"><span style="${SANS}; color:${SUB}">${parts.join(' &nbsp;›&nbsp; ')}</span></p>`;
  const h1 = (text) => `<h1 style="font-size:${S(40, 27)}px; line-height:${S(1.15, 1.25)}"><span style="${SERIF}; color:${NAVY}"><strong>${esc(text)}</strong></span></h1>`;
  const lead = (text) => `<p style="font-size:${S(19, 17)}px; line-height:1.55"><span style="${SERIF}; color:${BODY}">${esc(text)}</span></p>`;
  // Entry HTML (p, ul, ol, li, h3, strong, em, a) → styled HTML. Lists become paragraphs with explicit markers
  // because the site theme hides list bullets.
  const body = (html, opts) => {
    const o = opts || {};
    const size = o.size || S(17, 16);
    const font = o.sans ? SANS : SERIF;
    const li = (mark, indent, inner) => `<p style="font-size:${o.listSize || size}px; line-height:1.65; margin-left:${indent}px; text-indent:-${indent}px"><span style="${o.listSans ? SANS : font}; color:${TEXT}">${mark}&nbsp;&nbsp;${inner}</span></p>`;
    // Wix text elements have no space between blocks, so the space is written as small empty lines.
    const spaced = (out) => out
      .replace(/(<\/p>|<\/h3>)\s*(?=<p |<h3 )/g, (m, end, at, all) => {
        const next = all.slice(at + m.length);
        if (next.startsWith('<h3')) return end + gap(20);
        if (end === '</h3>') return end + gap(5);
        return end + gap(/^<p [^>]*text-indent/.test(next) ? 5 : 11);
      });
    return spaced(String(html || '')
      .replace(/<ol>([\s\S]*?)<\/ol>/g, (m, inner) => { let n = 0; return inner.replace(/<li>([\s\S]*?)<\/li>/g, (mm, x) => li(`<strong>${++n}.</strong>`, 24, x)); })
      .replace(/<ul>([\s\S]*?)<\/ul>/g, (m, inner) => inner.replace(/<li>([\s\S]*?)<\/li>/g, (mm, x) => li('•', 18, x)))
      .replace(/<p>/g, `<p style="font-size:${size}px; line-height:1.65"><span style="${font}; color:${TEXT}">`).replace(/<\/p>/g, '</span></p>')
      .replace(/<h3>/g, `<h3 style="font-size:${o.h3 || S(23, 20)}px; line-height:1.3"><span style="${SERIF}; color:${NAVY}"><strong>`).replace(/<\/h3>/g, '</strong></span></h3>')
      .replace(/<a\s[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, `<a href="$1" target="_blank" rel="noopener${o.nofollow ? ' nofollow' : ''}"><span style="color:${ACCENT}"><u>$2</u></span></a>`));
  };
  return { S, gap, kicker, note, link, outLink, crumbs, h1, lead, body };
}
