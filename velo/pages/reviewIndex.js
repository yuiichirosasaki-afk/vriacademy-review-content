// Page code: Review Articles (List), URL /review, and Review Events (List), URL /review/events.
// The same code runs on both pages (and on their /ja versions, which show the same English page):
//   /review                              front page
//   /review?topic=<slug>&country=<slug>  a topic, a country, or both
//   /review?topic=press-releases         press releases (only when PRESS is true in reviewShared.js)
//   /review/events?country=<slug>        the calendar
// The layout is drawn by <review-ui> (#reviewMain); this code loads the data.
import wixData from 'wix-data';
import wixLocationFrontend from 'wix-location-frontend';
import wixSeoFrontend from 'wix-seo-frontend';
import { SITE, NAME, PRESS, EVENTS_PATH, topicBySlug, countryBySlug, slimArticle, slimPress, chrome, listView, calendarView } from 'public/reviewShared.js';

$w.onReady(async function () {
  const url = wixLocationFrontend.url || '';
  const query = wixLocationFrontend.query || {};
  const now = new Date();
  // An unknown slug is ignored, so it shows the front page (or the other filter).
  const topic = topicBySlug(String(query.topic || ''));
  const country = countryBySlug(String(query.country || ''));
  const isEvents = /\/review\/events(\/|\?|#|$)/.test(url);
  const isPress = PRESS && !isEvents && query.topic === 'press-releases';

  let view; let data; let structured = null; let noindex = false;
  if (isEvents) {
    const items = await wixData.query('ReviewEvents').limit(500).find().then((r) => r.items).catch(() => []);
    view = calendarView(items, now);
    data = { view: 'events', section: 'events', country: country ? country.slug : '', heading: view.heading, intro: view.intro, events: view.events, verified: view.verified };
    structured = {
      '@context': 'https://schema.org', '@type': 'ItemList', name: view.heading,
      itemListElement: view.events.filter((e) => e.status !== 'past' && e.status !== 'cancelled')
        .map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.name, url: SITE + EVENTS_PATH + '/' + e.slug })),
    };
  } else if (isPress) {
    const items = await wixData.query('ReviewPressReleases').descending('publishedDate').limit(60).find().then((r) => r.items).catch(() => []);
    view = {
      path: '/review?topic=press-releases', title: `Press Releases | ${NAME}`,
      description: `The latest press releases for HR readers in Asia, distributed via VRITIMES and listed on ${NAME}.`,
    };
    data = { view: 'list', section: 'press', heading: 'Press Releases', intro: 'Supplied by companies via VRITIMES, not editorial content', releases: items.map(slimPress) };
    noindex = !items.length;
  } else {
    view = listView(topic, country);
    let q = wixData.query('ReviewArticles').le('publishAt', now);
    if (topic) q = q.eq('category', topic.name);
    if (country) q = q.hasSome('countries', [country.name]);
    const isList = !!(topic || country);
    const [articles, releases] = await Promise.all([
      q.descending('publishAt').limit(60).find().then((r) => r.items),
      PRESS && !isList ? wixData.query('ReviewPressReleases').descending('publishedDate').limit(4).find().then((r) => r.items).catch(() => []) : [],
    ]);
    data = { view: isList ? 'list' : 'front', topic: topic ? topic.slug : '', country: country ? country.slug : '', heading: view.heading, intro: view.intro, articles: articles.map(slimArticle), releases: releases.map(slimPress) };
    noindex = !!view.noindex || (isList && !articles.length);
    // Set our own data here: without it these pages carry the Course and FAQPage data of the main site.
    structured = {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: view.title, description: view.description, url: SITE + view.path, inLanguage: 'en',
      mainEntity: { '@type': 'ItemList', itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: SITE + '/review/' + a.slug })) },
    };
  }

  $w('#reviewMain').setAttribute('part', 'front');
  $w('#reviewMain').setAttribute('data', JSON.stringify(chrome(url, now, data)));

  await wixSeoFrontend.setTitle(view.title);
  await wixSeoFrontend.setMetaTags([
    { name: 'description', content: view.description },
    { property: 'og:title', content: view.title },
    { property: 'og:description', content: view.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: SITE + view.path },
  ].concat(noindex ? [{ name: 'robots', content: 'noindex, follow' }] : []));
  // Canonical is the English URL, also under /ja. No hreflang: there is no Japanese edition.
  try { await wixSeoFrontend.setLinks([{ rel: 'canonical', href: SITE + view.path }]); } catch (e) { /* keep Wix defaults */ }
  if (structured) { try { await wixSeoFrontend.setStructuredData([structured]); } catch (e) { /* optional */ } }
});
