// Page code: Review Articles (Item), URL /review/{slug} (and /ja/review/{slug}, the same English page).
// Top to bottom: #reviewTop (<review-ui part="top">), #articleHead (headline block), #articleHero (picture),
// #articleBody (article text), #reviewBottom (<review-ui part="bottom">).
// The text stays in Wix text elements so that it is in the server-rendered page and can be indexed.
import wixData from 'wix-data';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixLocationFrontend from 'wix-location-frontend';
import { SITE, NAME, EDITORS, TYPE_NAME, esc, topicByName, countryByName, listPath, dateTime, readMinutes, slimArticle, pickRelated, chrome } from 'public/reviewShared.js';
import { styler, NAVY, ACCENT, SUB, SANS } from 'public/reviewText.js';

$w.onReady(async function () {
  const item = $w('#dynamicDataset').getCurrentItem();
  if (!item) return;
  const now = new Date();
  const guide = item.articleType === 'guide';
  const type = TYPE_NAME[item.articleType] || 'Analysis';
  const topic = topicByName(item.category);
  const topicSlug = topic ? topic.slug : '';
  const only = (item.countries || []).length === 1 ? countryByName(item.countries[0]) : null;
  const t = styler(wixWindowFrontend.formFactor === 'Mobile');

  // Newest first: enough to find three related articles and five more for LATEST NEWS.
  const query = (f) => f(wixData.query('ReviewArticles').ne('slug', item.slug).le('publishAt', now)).descending('publishAt').limit(10).find().then((r) => r.items).catch(() => []);
  const [same, near, newest] = await Promise.all([
    query((q) => q.eq('category', item.category)),
    (item.countries || []).length ? query((q) => q.hasSome('countries', item.countries)) : [],
    query((q) => q),
  ]);
  const pool = [...new Map(same.concat(near, newest).map((a) => [a.slug, a])).values()].sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt));
  const related = pickRelated(item, pool);
  const shown = new Set(related.items.map((a) => a.slug));
  const latest = newest.filter((a) => !shown.has(a.slug)).slice(0, 5);

  const base = { narrow: true, plain: true, topic: topicSlug, country: only ? only.slug : '' };
  const url = wixLocationFrontend.url || '';
  $w('#reviewTop').setAttribute('part', 'top');
  $w('#reviewTop').setAttribute('data', JSON.stringify(chrome(url, now, base)));
  $w('#reviewBottom').setAttribute('part', 'bottom');
  $w('#reviewBottom').setAttribute('data', JSON.stringify(chrome(url, now, Object.assign({
    audience: item.audience || [], relatedTitle: related.title, related: related.items.map(slimArticle),
  }, base))));

  // Headline block. Links in Wix text elements have no /ja prefix: Wix adds it.
  $w('#articleHead').html = [
    t.crumbs([t.link('/review', 'Review'), t.link(listPath(topicSlug), item.category)]
      .concat(only ? [t.link(listPath('', only.slug), only.name)] : [], [type])),
    t.gap(8),
    `<p style="font-size:11px; letter-spacing:0.06em"><span style="${SANS}; color:${ACCENT}"><strong>${type.toUpperCase()}</strong></span><span style="${SANS}; color:${NAVY}"><strong> &nbsp;·&nbsp; ${esc(item.category).toUpperCase().replace(/&AMP;/g, '&amp;')}</strong></span></p>`,
    t.h1(item.title),
    t.gap(6),
    t.lead(item.dek),
    t.gap(6),
    `<p style="font-size:12px; line-height:1.6"><span style="${SANS}; color:${NAVY}"><strong>${EDITORS}</strong></span><span style="${SANS}; color:${SUB}"> · ${dateTime(item.publishAt)} · ${readMinutes(item)} min read</span></p>`,
  ].join('');

  // Picture
  const illustrated = /\.jpe?g($|\?)/i.test(item.heroImage || '');
  if (item.heroImage) {
    $w('#articleHero').src = item.heroImage;
    $w('#articleHero').alt = guide ? '' : `${item.dataFigure || ''} ${item.dataLabel || ''}`.trim();
  } else {
    $w('#articleHero').collapse();
  }

  // Body
  const b = [];
  const section = (title, html, color) => { b.push(t.gap(22), t.kicker(title, color), html); };
  if (item.dataSource) b.push(t.note(`Graphic: ${NAME}. Data: ${esc(String(item.dataSource).replace(/\.$/, ''))}.`));
  else if (illustrated) b.push(t.note('Illustration: AI-generated.'));
  b.push(t.gap(18), t.kicker(guide ? 'IN BRIEF' : 'NEWS IN BRIEF'));
  if (!guide) b.push(t.note('Compiled from media reports. Direct quotes are marked and sources are listed.'));
  b.push(t.body(item.summaryHtml));
  section(guide ? 'HOW TO DO IT' : (item.articleType === 'explainer' ? 'EXPLAINER' : 'BEHIND THE NEWS'), t.body(item.analysisHtml), ACCENT);
  section(guide ? 'TRY IT THIS WEEK' : 'WHAT IT MEANS FOR YOU', t.body(item.actionHtml, { h3: t.S(21, 19), listSans: true, listSize: 15 }), ACCENT);
  if (item.faqHtml) section('FREQUENTLY ASKED QUESTIONS', t.body(item.faqHtml, { h3: t.S(20, 18) }));
  if (/<li>/.test(item.sourcesHtml || '')) section('SOURCES', t.body(item.sourcesHtml, { sans: true, size: 13, nofollow: true }));
  else b.push(t.gap(22));
  b.push(t.note(`Quotations are used sparingly and credited to their source; copyright in quoted material remains with each publisher. Analysis reflects the view of the ${EDITORS}. This article is general information, not legal advice.`));
  // Plain links in the server-rendered text, so crawlers reach new articles without running the element.
  if (latest.length) {
    section('LATEST NEWS', latest.map((a) => `<p style="font-size:14px; line-height:1.55; margin-left:16px; text-indent:-16px"><span style="${SANS}; color:${SUB}">›&nbsp;&nbsp;${t.link('/review/' + a.slug, a.title, NAVY)}</span></p>`).join(''));
  }
  $w('#articleBody').html = b.join('');

  const title = item.seoTitle || item.title;
  const description = item.seoDescription || item.dek;
  const canonical = SITE + '/review/' + item.slug;
  await wixSeoFrontend.setTitle(`${title} | ${NAME}`);
  await wixSeoFrontend.setMetaTags([
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: canonical },
  ].concat(item.heroImage ? [{ property: 'og:image', content: item.heroImage }] : []));
  try { await wixSeoFrontend.setLinks([{ rel: 'canonical', href: canonical }]); } catch (e) { /* keep Wix defaults */ }
  await wixSeoFrontend.setStructuredData([{
    '@context': 'https://schema.org',
    '@type': guide ? 'Article' : 'NewsArticle',
    headline: item.title,
    description,
    image: item.heroImage ? [item.heroImage] : undefined,
    datePublished: new Date(item.publishAt).toISOString(),
    dateModified: new Date(item._updatedDate || item.publishAt).toISOString(),
    inLanguage: 'en',
    articleSection: item.category,
    mainEntityOfPage: canonical,
    author: { '@type': 'Organization', name: EDITORS },
    publisher: { '@type': 'Organization', name: NAME },
  }]);
});
