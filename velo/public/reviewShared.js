// public/reviewShared.js
// What the Review pages have in common: categories, dates, the short form of articles and events that
// <review-ui> needs, and the headings and SEO text of each list view. Imported by the page code in
// velo/pages/ and by preview/index.html. No Wix imports here, so it also runs in a plain browser.
import { TOPICS, COUNTRIES, HOUSE } from 'public/reviewConfig.js';

export { TOPICS, COUNTRIES, HOUSE };
export const SITE = 'https://www.vriacademy.com';
export const NAME = 'VRIAcademy Review';
export const EDITORS = 'VRIAcademy Review editors';
export const EVENTS_PATH = '/review/events';
export const PRESS = false; // D7: set to true once the VRITIMES feed is chosen (see README.md)
export const TYPE_NAME = { news: 'News', analysis: 'Analysis', explainer: 'Explainer', guide: 'Guide' };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
export function parse(j) { try { return j ? JSON.parse(j) : null; } catch (e) { return null; } }

// ---------- Categories ----------
export function topicBySlug(slug) { return TOPICS.find((t) => t.slug === slug) || null; }
export function topicByName(name) { return TOPICS.find((t) => t.name === name) || null; }
export function countryBySlug(slug) { return COUNTRIES.find((c) => c.slug === slug) || null; }
export function countryByName(name) { return COUNTRIES.find((c) => c.name === name) || null; }
// In running text: "the Philippines". As a label: "Philippines".
export function inText(country) { return country === 'Philippines' ? 'the Philippines' : country; }
export function listPath(topicSlug, countrySlug) {
  const q = [topicSlug && 'topic=' + topicSlug, countrySlug && 'country=' + countrySlug].filter(Boolean).join('&');
  return '/review' + (q ? '?' + q : '');
}
// '/ja' when the page was opened under /ja (Wix Multilingual); the Review shows the same English page there.
export function prefixOf(url) { return /^https?:\/\/[^/]+\/ja(\/|\?|#|$)/.test(url || '') ? '/ja' : ''; }

// ---------- Dates (all SGT, UTC+8) ----------
function sgt(d) { return new Date(new Date(d).getTime() + 8 * 3600 * 1000); }
export function day(d) { return d ? sgt(d).toISOString().slice(0, 10) : ''; }
export function dateTime(d) {
  const x = sgt(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}, ${p(x.getUTCHours())}:${p(x.getUTCMinutes())} SGT`;
}
export function longDate(d) { const x = sgt(d); return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`; }
function ymd(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3], dow: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() } : null;
}
// Plain days ('YYYY-MM-DD') → "28–29 April 2027 (Wednesday–Thursday)"
export function dateRange(s, e, withDays) {
  const a = ymd(s); const b = ymd(e) || a;
  if (!a) return '';
  const one = a.y === b.y && a.m === b.m && a.d === b.d;
  const dow = withDays ? ` (${DAYS[a.dow]}${one ? '' : '–' + DAYS[b.dow]})` : '';
  if (a.y === b.y && a.m === b.m) return `${a.d}${one ? '' : '–' + b.d} ${MONTHS[a.m]} ${a.y}${dow}`;
  if (a.y === b.y) return `${a.d} ${MONTHS[a.m]} – ${b.d} ${MONTHS[b.m]} ${a.y}${dow}`;
  return `${a.d} ${MONTHS[a.m]} ${a.y} – ${b.d} ${MONTHS[b.m]} ${b.y}${dow}`;
}

// ---------- Articles ----------
function words(h) { return String(h || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length; }
export function readMinutes(a) {
  return Math.max(2, Math.round((words(a.summaryHtml) + words(a.analysisHtml) + words(a.actionHtml) + words(a.faqHtml)) / 200));
}
export function slimArticle(a) {
  return {
    slug: a.slug, title: a.title, category: a.category, countries: a.countries || [], articleType: a.articleType,
    dek: a.dek, publishAt: a.publishAt, heroImage: a.heroImage || '', readMin: readMinutes(a),
  };
}
// Three articles for "More in <Topic>": same topic, then the same country, then the newest. `list` is newest first.
export function pickRelated(item, list) {
  const rest = list.filter((a) => a.slug !== item.slug);
  const same = rest.filter((a) => a.category === item.category);
  const near = rest.filter((a) => same.indexOf(a) < 0 && (a.countries || []).some((c) => (item.countries || []).indexOf(c) >= 0));
  const other = rest.filter((a) => same.indexOf(a) < 0 && near.indexOf(a) < 0);
  return { title: same.length ? 'More in ' + item.category : 'Related', items: same.concat(near, other).slice(0, 3) };
}
export function slimPress(r) { return { slug: r.slug, title: r.title, publishedDate: r.publishedDate, imageUrl: r.imageUrl || '' }; }

// ---------- Events (collection items: dates as Date, JSON fields as text) ----------
// Worked out on every page view: the feed's own `status` is only refreshed by the monthly run.
export function eventStatus(e, today) {
  if (e.dateStatus === 'cancelled') return 'cancelled';
  const s = day(e.startDate);
  if (e.dateStatus !== 'confirmed' || !s) return 'tba';
  return today < s ? 'upcoming' : (today <= (day(e.endDate) || s) ? 'ongoing' : 'past');
}
export function slimEvent(e, today) {
  return {
    slug: e.slug, name: e.title, type: e.type, country: e.country || '', city: e.city || '', venue: e.venue || '', organizer: e.organizer || '',
    start: day(e.startDate), end: day(e.endDate), dateStatus: e.dateStatus, status: eventStatus(e, today),
    tags: e.tags || [], own: !!e.isOwnEvent, last: parse(e.lastEditionJson), relevance: e.relevance || 'B', verified: day(e.verifiedAt),
  };
}
const ORDER = { ongoing: 0, upcoming: 0, tba: 1, past: 2, cancelled: 3 };
export function sortEvents(a, b) {
  if (ORDER[a.status] !== ORDER[b.status]) return ORDER[a.status] - ORDER[b.status];
  if (ORDER[a.status] === 0) return a.start < b.start ? -1 : (a.start > b.start ? 1 : a.name.localeCompare(b.name));
  if (a.status === 'past') return a.start < b.start ? 1 : -1;
  if (a.relevance !== b.relevance) return a.relevance < b.relevance ? -1 : 1;
  return a.name.localeCompare(b.name);
}
// Up to three other open events: same country first.
export function pickEvents(item, list) {
  const open = list.filter((e) => e.slug !== item.slug && e.status !== 'past' && e.status !== 'cancelled').sort(sortEvents);
  const same = open.filter((e) => e.country === item.country);
  return same.concat(open.filter((e) => same.indexOf(e) < 0)).slice(0, 3);
}

// ---------- Data for <review-ui> ----------
export function chrome(url, now, more) {
  return Object.assign({ base: prefixOf(url), now: new Date(now).toISOString(), topics: TOPICS, countries: COUNTRIES, house: HOUSE, press: PRESS }, more);
}

// Heading, intro and SEO text of a list view. topic / country are entries of TOPICS / COUNTRIES, or null.
export function listView(topic, country) {
  const where = country ? inText(country.name) : '';
  if (topic && country) {
    return {
      path: listPath(topic.slug, country.slug), heading: `${topic.name} in ${where}`, intro: `${topic.name} news, analysis and guides for employers in ${where}`,
      title: `${topic.name} in ${country.name} | ${NAME}`, description: `${topic.name} news, analysis and guides for employers in ${where} from ${NAME}.`, noindex: true,
    };
  }
  if (topic) {
    return {
      path: listPath(topic.slug), heading: topic.name, intro: `${topic.desc} across Asia`,
      title: `${topic.name} — News & Guides | ${NAME}`, description: `${topic.name} news, analysis and guides for HR teams in Asia from ${NAME}.`,
    };
  }
  if (country) {
    return {
      path: listPath('', country.slug), heading: country.name, intro: `HR and workforce news and analysis for employers in ${where}`,
      title: `${country.name} HR News & Analysis | ${NAME}`, description: `HR and workforce news and analysis for employers in ${where} from ${NAME}.`,
    };
  }
  return {
    path: '/review', title: `${NAME} — HR News & Analysis for Asia`,
    description: 'News, analysis and practical guides on labour law, pay, hiring, managing people and training for HR teams in Southeast Asia.',
  };
}

// The calendar. items: ReviewEvents entries.
export function calendarView(items, now) {
  const today = day(now);
  const cutoff = day(new Date(new Date(now).getTime() - 90 * 86400000));
  const events = items.map((e) => slimEvent(e, today))
    // a cancelled event leaves the list 90 days after it was last checked
    .filter((e) => !(e.status === 'cancelled' && e.verified && e.verified < cutoff))
    .sort(sortEvents);
  const years = events.filter((e) => ORDER[e.status] === 0).map((e) => e.start.slice(0, 4)).sort();
  const last = years[years.length - 1];
  const year = years.length ? (years[0] === last ? last : years[0] + '–' + last) : String(+today.slice(0, 4) + (+today.slice(5, 7) >= 10 ? 1 : 0));
  const heading = `Asia HR Events Calendar ${year}`;
  return {
    path: EVENTS_PATH, heading, events, verified: events.map((e) => e.verified).sort().pop() || '',
    intro: 'Dates, venues and organisers of HR and people-development conferences in Asia, on one page. Dates are listed only once the organiser has announced them.',
    title: `${heading} | ${NAME}`,
    description: 'Dates, venues and organisers of HR conferences in Asia. Dates come from organisers’ official announcements and are re-checked monthly.',
  };
}
