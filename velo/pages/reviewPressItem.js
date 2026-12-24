// Page code: Review Press (Item), URL /review/press/{slug}. D7: not in use until the VRITIMES feed is chosen.
// #reviewTop, #articleHead (press release text), #reviewBottom. Canonical points to the original on VRITIMES.
import wixData from 'wix-data';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixLocationFrontend from 'wix-location-frontend';
import { NAME, esc, longDate, slimArticle, chrome } from 'public/reviewShared.js';
import { styler, NAVY, SUB, SANS } from 'public/reviewText.js';

// Keep simple tags only and drop all attributes except web links.
function clean(html) {
  return String(html || '')
    .replace(/<(script|style|iframe|figure|table)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\s[^>]*href="(https?:[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[[a $1]]$2[[/a]]')
    .replace(/<h[1-6](\s[^>]*)?>/gi, '<h3>').replace(/<\/h[1-6]>/gi, '</h3>')
    .replace(/<b(\s[^>]*)?>/gi, '<strong>').replace(/<\/b>/gi, '</strong>').replace(/<i(\s[^>]*)?>/gi, '<em>').replace(/<\/i>/gi, '</em>')
    .replace(/<(\/?)(p|ul|ol|li|strong|em|h3|br)(\s[^>]*)?>/gi, (m, s, n) => `<${s}${n.toLowerCase()}>`)
    .replace(/<(?!\/?(p|ul|ol|li|strong|em|h3|br)>)[^>]*>/gi, '')
    .replace(/\[\[a ([^\]]*)\]\]/g, '<a href="$1">').replace(/\[\[\/a\]\]/g, '</a>')
    .replace(/<p>\s*<\/p>/g, '');
}

$w.onReady(async function () {
  const item = $w('#dynamicDataset').getCurrentItem();
  if (!item) return;
  const now = new Date();
  const url = wixLocationFrontend.url || '';
  const t = styler(wixWindowFrontend.formFactor === 'Mobile');
  const base = { narrow: true, plain: true, section: 'press' };
  $w('#reviewTop').setAttribute('part', 'top');
  $w('#reviewTop').setAttribute('data', JSON.stringify(chrome(url, now, base)));
  const more = await wixData.query('ReviewArticles').le('publishAt', now).descending('publishAt').limit(3).find().then((r) => r.items).catch(() => []);
  $w('#reviewBottom').setAttribute('part', 'bottom');
  $w('#reviewBottom').setAttribute('data', JSON.stringify(chrome(url, now, Object.assign({ relatedTitle: 'Latest from our editors', related: more.map(slimArticle) }, base))));

  $w('#articleHead').html = [
    t.crumbs([t.link('/review', 'Review'), t.link('/review?topic=press-releases', 'Press Releases')]),
    t.gap(8),
    `<p style="font-size:11px; letter-spacing:0.06em"><span style="${SANS}; color:${NAVY}"><strong>PRESS RELEASE</strong></span><span style="${SANS}; color:${SUB}"> &nbsp;·&nbsp; NOT EDITORIAL CONTENT</span></p>`,
    t.h1(item.title),
    t.note(`${longDate(item.publishedDate)} · Distributed via VRITIMES`),
    t.gap(12),
    t.body(clean(item.bodyHtml || `<p>${esc(item.excerpt)}</p>`), { nofollow: true }),
    t.gap(12),
    t.note(`This is a press release from the company concerned, distributed via VRITIMES. The ${NAME} editors have not changed its content. ${t.outLink(item.sourceUrl, 'Read the original on VRITIMES', 'noopener')}`),
  ].join('');

  const description = String(item.excerpt || '').slice(0, 155);
  await wixSeoFrontend.setTitle(`${item.title} | Press Release | ${NAME}`);
  await wixSeoFrontend.setMetaTags([
    { name: 'description', content: description },
    { property: 'og:title', content: item.title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
  ].concat(item.imageUrl ? [{ property: 'og:image', content: item.imageUrl }] : []));
  if (item.sourceUrl) await wixSeoFrontend.setLinks([{ rel: 'canonical', href: item.sourceUrl }]);
});
