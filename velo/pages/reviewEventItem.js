// Page code: Review Events (Item), URL /review/events/{slug} (and /ja/review/events/{slug}, the same English page).
// One page per event edition from ReviewEvents (EVENTS.md). Top to bottom: #reviewTop (<review-ui part="top">),
// #articleHead (name, status, facts), #articleHero (collapsed), #articleBody (overview, figures, FAQ, sources),
// #reviewBottom (<review-ui part="eventBottom">).
import wixData from 'wix-data';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixLocationFrontend from 'wix-location-frontend';
import { SITE, NAME, EVENTS_PATH, esc, parse, day, dateRange, slimEvent, pickEvents, countryByName, chrome } from 'public/reviewShared.js';
import { styler, NAVY, ACCENT, TEXT, SUB, SERIF, SANS } from 'public/reviewText.js';

const ADMISSION = { free: 'Free', paid: 'Paid', mixed: 'Free exhibition, paid conference' };
const ISO = { Indonesia: 'ID', Malaysia: 'MY', Philippines: 'PH', Singapore: 'SG', Thailand: 'TH', Vietnam: 'VN' };

function host(url) { return String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, ''); }
function number(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

$w.onReady(async function () {
  let raw = null;
  try { raw = $w('#dynamicDataset').getCurrentItem(); } catch (e) { /* no dataset on this page */ }
  if (!raw || !raw.dateStatus) {
    const p = wixLocationFrontend.path || [];
    raw = await wixData.query('ReviewEvents').eq('slug', p[p.length - 1] || '').limit(1).find().then((r) => r.items[0]).catch(() => null);
  }
  if (!raw) return;

  const now = new Date();
  const today = day(now);
  const e = slimEvent(raw, today);
  const dated = e.dateStatus === 'confirmed' && !!e.start;
  const cancelled = e.status === 'cancelled';
  const country = countryByName(e.country);
  const url = wixLocationFrontend.url || '';
  const t = styler(wixWindowFrontend.formFactor === 'Mobile');
  const others = await wixData.query('ReviewEvents').ne('slug', raw.slug).limit(200).find().then((r) => r.items.map((x) => slimEvent(x, today))).catch(() => []);

  const base = { narrow: true, plain: true, section: 'events', country: country ? country.slug : '' };
  $w('#reviewTop').setAttribute('part', 'top');
  $w('#reviewTop').setAttribute('data', JSON.stringify(chrome(url, now, base)));
  $w('#reviewBottom').setAttribute('part', 'eventBottom');
  $w('#reviewBottom').setAttribute('data', JSON.stringify(chrome(url, now, Object.assign({
    event: Object.assign({ officialUrl: raw.officialUrl || '' }, e), related: pickEvents(e, others),
  }, base))));
  try { $w('#articleHero').collapse(); } catch (err) { /* no image on this page */ }

  // Name, status and facts
  const fact = (label, html) => `<p style="font-size:${t.S(16, 15)}px; line-height:1.6"><span style="${SANS}; color:${SUB}">${label}</span><span style="${SANS}; color:${NAVY}"> &nbsp; <strong>${html}</strong></span></p>`;
  const badge = cancelled ? 'CANCELLED' : (dated ? 'OFFICIAL DATES' : 'DATES NOT ANNOUNCED');
  const place = e.own ? 'Online · live, in English' : [e.venue, e.city, e.country].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
  const head = [
    t.crumbs([t.link('/review', 'Review'), t.link(EVENTS_PATH, 'HR Calendar'), esc(e.name)]),
    t.gap(8),
    `<p style="font-size:11px; letter-spacing:0.06em"><span style="${SANS}; color:${ACCENT}"><strong>${badge}</strong></span>${e.own ? `<span style="${SANS}; color:${NAVY}"><strong> &nbsp;·&nbsp; ORGANISED BY THE PUBLISHER OF THIS SITE</strong></span>` : ''}</p>`,
    t.h1(e.name),
  ];
  if (raw.seoDescription) head.push(t.gap(6), t.lead(raw.seoDescription));
  head.push(t.gap(10), fact('Dates', cancelled ? 'Cancelled' : (dated ? dateRange(e.start, e.end, !e.own) : 'Not yet announced by the organiser')));
  if (place) head.push(fact(e.own ? 'Format' : 'Venue', esc(place)));
  if (e.organizer) head.push(fact('Organiser', esc(e.organizer)));
  if (e.last && e.last.startDate) head.push(fact('Previous edition', esc(dateRange(e.last.startDate, e.last.endDate) + (e.last.venue ? ', ' + e.last.venue : ''))));
  if (ADMISSION[raw.admission]) head.push(fact('Admission', ADMISSION[raw.admission]));
  if (raw.officialUrl && !e.own) head.push(fact('Official site', t.outLink(raw.officialUrl, host(raw.officialUrl))));
  $w('#articleHead').html = head.join('');

  // Overview, organiser figures, FAQ, sources
  const b = [t.kicker('OVERVIEW'), t.body(raw.summaryHtml, { nofollow: true })];
  [['exhibitors', parse(raw.exhibitorsJson)], ['visitors', parse(raw.visitorsJson)]].filter((f) => f[1] && f[1].value).forEach(([name, f], i) => {
    if (!i) b.push(t.gap(22), t.kicker('ORGANISER FIGURES'));
    b.push(`<p style="font-size:${t.S(18, 17)}px; line-height:1.6"><span style="${SERIF}; color:${NAVY}"><strong>${number(f.value)}</strong></span><span style="${SANS}; color:${TEXT}"> ${name}, ${esc(f.edition)} edition</span></p>`,
      t.note(`According to the organiser — ${t.outLink(f.sourceUrl, host(f.sourceUrl))}`));
  });
  if (raw.faqHtml) b.push(t.gap(22), t.kicker('FREQUENTLY ASKED QUESTIONS'), t.body(raw.faqHtml, { h3: t.S(20, 18), nofollow: true }));
  b.push(t.gap(22), t.kicker('SOURCES'), t.body(raw.sourcesHtml, { sans: true, size: 13, nofollow: true }));
  if (e.verified) b.push(t.note(`Last checked ${dateRange(e.verified)}. Schedules can change; confirm with the organiser.`));
  $w('#articleBody').html = b.join('');

  const title = raw.seoTitle || e.name;
  const description = raw.seoDescription || '';
  const canonical = SITE + EVENTS_PATH + '/' + e.slug;
  await wixSeoFrontend.setTitle(`${title} | ${NAME}`);
  await wixSeoFrontend.setMetaTags([
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonical },
  ]);
  try { await wixSeoFrontend.setLinks([{ rel: 'canonical', href: canonical }]); } catch (err) { /* keep Wix defaults */ }
  // Event structured data only when the dates are confirmed (Google requires startDate).
  if (dated) {
    const mode = e.own ? 'Online' : 'Offline';
    try {
      await wixSeoFrontend.setStructuredData([{
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: e.name,
        description,
        startDate: e.start,
        endDate: e.end || e.start,
        eventAttendanceMode: `https://schema.org/${mode}EventAttendanceMode`,
        eventStatus: 'https://schema.org/EventScheduled',
        location: e.own ? { '@type': 'VirtualLocation', url: raw.officialUrl }
          : { '@type': 'Place', name: e.venue || e.city, address: { '@type': 'PostalAddress', addressLocality: e.city, addressCountry: ISO[e.country] } },
        organizer: { '@type': 'Organization', name: e.organizer, url: raw.officialUrl },
        url: canonical,
      }]);
    } catch (err) { /* optional */ }
  }
});
