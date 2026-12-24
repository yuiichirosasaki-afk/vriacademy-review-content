// public/custom-elements/review-ui.js
// <review-ui part="front|top|bottom|eventBottom" data='{...}'>
// Draws VRIAcademy Review into the light DOM. Page code passes the data as a JSON string.
//   front       — a whole page. d.view = 'front' (front page), 'list' (topic, country, press releases) or 'events' (calendar)
//   top         — top bar, masthead, navigation and leader ad of an article, event or press-release page
//   bottom      — related articles, "Written for", side ad, course band, footer
//   eventBottom — actions of an event page, other events, course band, footer
// In every view: d.base ('' or '/ja'), d.now (ISO), d.topics, d.countries, d.house (public/reviewConfig.js),
// d.topic / d.country (chosen slugs), d.section ('events' | 'press' | ''), d.press (press releases on, D7),
// d.plain (item pages: navigation links do not combine), d.narrow (980 px of content, lines up with Wix text).
// House ads take every date, course name and link from d.house. Nothing about a cohort is typed here.

const NAVY = '#0F1B4C';
const ACCENT = '#0A4FE0';
const TEXT = '#243047';
const BODY = '#3B4659';
const MUTED = '#5B6475';
const SUB = '#6B7280';
const LINE = '#DCE3EF';
const LINE2 = '#E3E8F1';
const PANEL = '#F5F7FB';
const TINT = '#EEF3FF';
const PALE = '#F7FAFF';
const ON_NAVY = '#A9BEF2';
const SERIF = "'Source Serif 4',Georgia,serif";
const SANS = "'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',sans-serif";

const EVENTS_PATH = '/review/events';
const TYPE_NAME = { news: 'News', analysis: 'Analysis', explainer: 'Explainer', guide: 'Guide' };
const EVENT_TYPE = { conference: 'Conference', 'live-training': 'Live training' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// Times are shown in SGT (UTC+8).
function sgt(d) { return new Date(new Date(d).getTime() + 8 * 3600 * 1000); }
function date(d) { if (!d) return ''; const x = sgt(d); return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`; }
function shortDate(d) { const x = sgt(d); return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()].slice(0, 3)}`; }
// Event and cohort dates are plain 'YYYY-MM-DD' days, never shifted by time zone.
function ymd(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3], dow: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() } : null;
}
function plainDay(s, short) { const a = ymd(s); return a ? `${a.d} ${short ? MONTHS[a.m].slice(0, 3) : MONTHS[a.m]} ${a.y}` : ''; }
function dateRange(s, e) {
  const a = ymd(s); const b = ymd(e) || a;
  if (!a) return '';
  if (a.y === b.y && a.m === b.m) return `${a.d}${a.d === b.d ? '' : '–' + b.d} ${MONTHS[a.m]} ${a.y}`;
  if (a.y === b.y) return `${a.d} ${MONTHS[a.m]} – ${b.d} ${MONTHS[b.m]} ${a.y}`;
  return `${plainDay(s)} – ${plainDay(e)}`;
}
// Date column of the calendar: "28–29"; across months "30 Mar – 2 Apr".
function dayRange(s, e) {
  const a = ymd(s); const b = ymd(e) || a;
  if (a.m === b.m && a.y === b.y) return a.d === b.d ? String(a.d) : `${a.d}–${b.d}`;
  return `${a.d} ${MONTHS[a.m].slice(0, 3)} – ${b.d} ${MONTHS[b.m].slice(0, 3)}`;
}
function dowRange(s, e) {
  const a = ymd(s); const b = ymd(e) || a;
  const n = (x) => DAYS[x.dow].slice(0, 3);
  return !e || s === e ? n(a) : `${n(a)}–${n(b)}`;
}
function inText(country) { return country === 'Philippines' ? 'the Philippines' : country; }
function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

// Phone rules, used twice: by screen width, and by the element's own width (Wix's mobile view can keep a
// wide window and only narrow the page column).
const PHONE = `
 review-ui .rv-front,review-ui .rv-g3,review-ui .rv-g4{grid-template-columns:minmax(0,1fr)}
 review-ui .rv-front-latest{grid-column:auto}
 review-ui .rv-more{grid-template-columns:minmax(0,1fr)}
 review-ui .rv-lead-title{font-size:30px}
 review-ui .rv-logo-top{font-size:40px}
 review-ui .rv-h1{font-size:30px}
 review-ui .rv-rel-img{width:112px}
 review-ui .ev-row{flex-wrap:wrap;gap:10px 16px}
 review-ui .ev-main{flex:1 1 200px}
 review-ui .ev-side{flex:1 1 100%;flex-direction:row;align-items:center;justify-content:space-between}
 review-ui .rv-btn{min-height:44px}
`;
const CSS = `
[data-testid="colorUnderlay"]{background-color:#FFFFFF!important}
review-ui{min-height:0!important;height:auto!important}
[id^="comp-"]:has(> review-ui){height:auto!important;min-height:0!important}
review-ui{display:block;width:100%;font-family:${SANS};color:${TEXT};background:#fff;-webkit-font-smoothing:antialiased;container:rv / inline-size}
review-ui *{box-sizing:border-box}
review-ui h1,review-ui h2,review-ui h3,review-ui p,review-ui ol{margin:0;padding:0}
review-ui ol{list-style:none}
review-ui a{color:${NAVY};text-decoration:none}
review-ui a:hover{color:${ACCENT};text-decoration:underline}
review-ui a:focus-visible,review-ui button:focus-visible,review-ui input:focus-visible,review-ui select:focus-visible{outline:2px solid ${ACCENT};outline-offset:2px}
review-ui .rv-wrap{max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px}
review-ui.rv-narrow .rv-wrap{max-width:1028px}
review-ui .rv-serif{font-family:${SERIF};font-weight:700;color:${NAVY}}
review-ui .rv-serif a{color:inherit}
review-ui .rv-serif a:hover{color:${ACCENT}}
review-ui .rv-topbar{background:${PANEL};border-bottom:1px solid ${LINE2};font-size:12px;color:${MUTED}}
review-ui .rv-topbar .rv-wrap{padding-top:8px;padding-bottom:8px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 24px}
review-ui .rv-topbar a{font-weight:600}
review-ui .rv-logo{font-family:${SERIF};font-weight:700;letter-spacing:-.01em;line-height:1.1;color:${NAVY}}
review-ui .rv-logo span{color:${ACCENT}}
review-ui a.rv-logo:hover{color:${NAVY};text-decoration:none}
review-ui .rv-logo-top{display:inline-block;font-size:44px}
review-ui .rv-nav{border-top:2px solid ${NAVY};border-bottom:1px solid ${LINE};display:flex;gap:22px;overflow-x:auto;white-space:nowrap;font-size:14px;font-weight:600;scrollbar-width:none;-webkit-overflow-scrolling:touch}
review-ui .rv-nav a{padding:12px 0 10px;border-bottom:2px solid transparent}
review-ui .rv-nav a:hover{text-decoration:none}
review-ui .rv-nav a[aria-current]{color:${ACCENT};border-bottom-color:${ACCENT}}
review-ui .rv-cnav{margin-top:6px;background:${TINT};display:flex;gap:24px;overflow-x:auto;white-space:nowrap;padding:9px 14px;font-size:14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
review-ui .rv-nav::-webkit-scrollbar,review-ui .rv-cnav::-webkit-scrollbar{display:none}
review-ui .rv-nav a,review-ui .rv-cnav a{flex:0 0 auto}
review-ui .rv-cnav a{color:#33405E;border-bottom:2px solid transparent}
review-ui .rv-cnav a:hover{text-decoration:none;color:${ACCENT}}
review-ui .rv-cnav a[aria-current]{font-weight:600;color:${NAVY};border-bottom-color:${NAVY}}
review-ui .rv-kicker{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${ACCENT}}
review-ui .rv-kicker b{color:${NAVY};font-weight:700}
review-ui .rv-label{font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${NAVY}}
review-ui .rv-meta{font-size:12px;color:${SUB}}
review-ui .rv-dek{font-size:13.5px;line-height:1.55;color:${BODY}}
review-ui .rv-rule{border-top:2px solid ${NAVY};padding-top:12px}
review-ui .rv-sechead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px}
review-ui .rv-pic{position:relative;display:block;width:100%;aspect-ratio:16/9;border-radius:4px;overflow:hidden;background:${NAVY}}
review-ui .rv-pic img{display:block;width:100%;height:100%;object-fit:cover}
review-ui .rv-pic .rv-ph{position:absolute;left:14px;top:14px;right:14px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:${ON_NAVY}}
review-ui .rv-guide{position:absolute;left:10px;top:10px;font-size:10px;font-weight:700;letter-spacing:.08em;color:#fff;background:${NAVY};padding:3px 7px;border-radius:3px}
review-ui .rv-guide.on-card{left:auto;right:10px;color:${NAVY};background:#fff}
review-ui .rv-front{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:28px}
review-ui .rv-more{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:18px;padding-top:16px;border-top:1px solid ${LINE}}
review-ui .rv-lead-title{font-size:32px;line-height:1.18}
review-ui .rv-h1{font-size:36px;line-height:1.15}
review-ui .rv-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px 28px}
review-ui .rv-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
review-ui .rv-full{grid-column:1/-1}
review-ui .rv-ad{display:block;font-size:10px;letter-spacing:.12em;color:${SUB};margin-bottom:6px}
review-ui .rv-btn{display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;padding:12px 18px;border-radius:999px;white-space:nowrap;border:1.5px solid ${NAVY};background:${NAVY};color:#fff}
review-ui a.rv-btn:hover{color:#fff;text-decoration:none;filter:brightness(1.25)}
review-ui .rv-btn.ghost{background:transparent;color:${NAVY}}
review-ui a.rv-btn.ghost:hover{color:${ACCENT};border-color:${ACCENT};filter:none}
review-ui .rv-btn.white{background:#fff;color:${NAVY};border-color:#fff}
review-ui a.rv-house:hover,review-ui a.rv-house:hover *{text-decoration:none}
review-ui .rv-leader{display:flex;flex-wrap:wrap;border:1px solid ${LINE};border-radius:6px;overflow:hidden;background:${PALE};color:${NAVY}}
review-ui a.rv-leader:hover{color:${NAVY};border-color:${ACCENT}}
review-ui .rv-leader-pic{flex:1 1 260px;min-height:150px;position:relative;overflow:hidden;background:#E7EDFD}
review-ui .rv-leader-pic img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover}
review-ui .rv-tag{font-size:10px;font-weight:700;letter-spacing:.1em;padding:3px 8px;border-radius:3px}
review-ui .rv-leader-pic .rv-tag{position:absolute;right:14px;top:12px;color:#fff;background:${NAVY}}
review-ui .rv-leader-text{flex:3 1 420px;min-width:0;padding:18px 24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
review-ui .rv-facts{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;font-size:13px}
review-ui .rv-facts>span{color:${MUTED}}
review-ui .rv-facts>b{font-weight:600;color:${NAVY}}
review-ui .rv-line{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:${ACCENT}}
review-ui .rv-wide{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;background:${NAVY};color:#fff;border-radius:8px;padding:24px 28px}
review-ui a.rv-wide:hover,review-ui a.rv-side:hover{color:#fff}
review-ui .rv-side{display:flex;flex-direction:column;gap:10px;background:${NAVY};color:#fff;border-radius:8px;padding:22px 22px 24px}
review-ui .rv-side .rv-btn{align-self:flex-start;font-size:13.5px;padding:11px 16px}
review-ui .rv-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
review-ui .rv-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #5A6A9E;border-radius:999px;padding:3px 10px 3px 3px;font-size:12px;color:#fff}
review-ui .rv-chip i{font-style:normal;width:18px;height:18px;border-radius:50%;background:#fff;color:${NAVY};font-weight:700;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
review-ui .rv-band{display:flex;flex-wrap:wrap;border:1px solid ${LINE};border-radius:8px;overflow:hidden;background:${PALE}}
review-ui .rv-band-l{flex:1 1 320px;min-width:0;background:${NAVY};color:#fff;padding:24px 26px}
review-ui .rv-band-l ol{margin-top:16px;display:flex;flex-direction:column;gap:7px}
review-ui .rv-band-l li{display:flex;gap:12px;align-items:center}
review-ui .rv-band-l li>span{width:52px;flex:none;font-size:11px;color:${ON_NAVY}}
review-ui .rv-band-l li>b{flex:1;background:#1B2A66;border-radius:4px;padding:6px 10px;font-size:13px;font-weight:600}
review-ui .rv-band-l li:last-child>b{background:#fff;color:${NAVY};font-weight:700}
review-ui .rv-band-r{flex:2 1 460px;min-width:0;padding:26px 30px}
review-ui .rv-aud{font-size:12px;font-weight:600;padding:4px 9px;border:1px solid #C9D3E3;border-radius:3px;color:${NAVY}}
review-ui .rv-rel-img{flex:none;align-self:flex-start;width:156px;border-radius:3px}
review-ui .rv-foot a{display:block;color:${MUTED}}
review-ui .rv-foot a:hover{color:${ACCENT}}
review-ui .ev-hide{display:none!important}
review-ui .ev-input{font-family:inherit;font-size:14px;padding:10px 12px;border:1px solid #C9D3E3;border-radius:4px;background:#fff;color:${NAVY};width:100%}
review-ui .ev-lab{font-size:12px;font-weight:600;color:${NAVY}}
review-ui .ev-btn{font-family:inherit;font-size:13px;font-weight:600;padding:8px 14px;border-radius:4px;border:1px solid #C9D3E3;background:#fff;color:${NAVY};cursor:pointer}
review-ui .ev-btn[aria-pressed="true"]{border-color:${NAVY};background:${NAVY};color:#fff}
review-ui .ev-check{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${NAVY};cursor:pointer}
review-ui .ev-check input{width:16px;height:16px;accent-color:${NAVY};margin:0}
review-ui .ev-row{display:flex;gap:18px;padding:16px 0;border-bottom:1px solid ${LINE2}}
review-ui .ev-row:last-child{border-bottom:0}
review-ui .ev-date{width:86px;flex:none}
review-ui .ev-main{flex:1;min-width:0}
review-ui .ev-side{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
review-ui .ev-side a{font-size:13px;font-weight:600;color:${ACCENT}}
review-ui .ev-tag{font-size:11.5px;font-weight:600;padding:2px 8px;border:1px solid #D5DBE7;border-radius:3px;color:#1E2A4A}
review-ui .ev-tag.type{border-color:#C9D6F2;background:#F3F6FD}
review-ui .ev-badge{display:inline-block;font-size:11px;font-weight:700;color:${NAVY};background:#fff;border:1px solid ${NAVY};padding:2px 7px;border-radius:3px;white-space:nowrap}
review-ui .ev-badge.solid{color:#fff;background:${NAVY}}
review-ui .ev-badge.now{color:#fff;background:${ACCENT};border-color:${ACCENT}}
@media (max-width:1080px){review-ui .rv-front{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}review-ui .rv-front-latest{grid-column:1/-1}review-ui .rv-g3,review-ui .rv-g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){${PHONE}}
@container rv (max-width:760px){${PHONE}}
`;

function ensureAssets() {
  if (document.getElementById('rv-css')) return;
  const l = document.createElement('link');
  l.id = 'rv-fonts';
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap';
  document.head.appendChild(l);
  const s = document.createElement('style');
  s.id = 'rv-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

class ReviewUi extends HTMLElement {
  static get observedAttributes() { return ['data', 'part']; }
  connectedCallback() { ensureAssets(); this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  render() {
    let d = null;
    try { d = JSON.parse(this.getAttribute('data') || 'null'); } catch (e) { /* drawn when valid data arrives */ }
    if (!d || !d.house) { this.innerHTML = ''; return; }
    this.d = Object.assign({ base: '', now: Date.now(), topics: [], countries: [], topic: '', country: '', section: '' }, d);
    this.ads = this.houseFacts();
    this.setAttribute('lang', 'en');
    this.classList.toggle('rv-narrow', !!d.narrow);
    const part = this.getAttribute('part') || 'front';
    let html = '';
    if (part === 'front') html = this.top() + (d.view === 'events' ? this.calendar() : (d.view === 'list' ? this.list() : this.front())) + this.footer();
    else if (part === 'top') html = this.top();
    else if (part === 'bottom') html = this.related() + this.wrap(this.courseBand(), 52) + this.footer();
    else if (part === 'eventBottom') html = this.eventBottom() + this.footer();
    this.innerHTML = html;
    this.bindCalendar();
  }

  // ---------- Links ----------
  L(path) { return esc(this.d.base + path); }
  A(path) { return esc(this.d.house.site + path); } // ads and main-site links: always the English page
  article(a) { return this.L('/review/' + a.slug); }
  listUrl(topic, country) {
    const q = [topic && 'topic=' + encodeURIComponent(topic), country && 'country=' + encodeURIComponent(country)].filter(Boolean).join('&');
    return this.L('/review' + (q ? '?' + q : ''));
  }
  eventsUrl(country) { return this.L(EVENTS_PATH + (country ? '?country=' + encodeURIComponent(country) : '')); }
  topicSlug(name) { const t = this.d.topics.find((x) => x.name === name); return t ? t.slug : ''; }

  // ---------- Page frame ----------
  top() { return this.topbar() + this.masthead() + `<div class="rv-wrap" style="padding-top:18px">${this.leader()}</div>`; }
  wrap(html, top) { return `<div class="rv-wrap" style="margin-top:${top}px">${html}</div>`; }

  topbar() {
    const x = sgt(this.d.now);
    const next = this.ads.next;
    return `<div class="rv-topbar"><div class="rv-wrap"><span>${DAYS[x.getUTCDay()]}, ${date(this.d.now)} · Asia edition</span>
<a href="${this.A(this.d.house.links.courses)}">VRIAcademy${next ? ` · Next cohort ${plainDay(next.start, true)}` : ''} →</a></div></div>`;
  }

  masthead() {
    return `<header class="rv-wrap" style="padding-top:28px;padding-bottom:16px">
<a class="rv-logo rv-logo-top" href="${this.L('/review')}">VRIAcademy <span>Review</span></a>
<p style="margin-top:6px;font-size:14px;color:${MUTED}">HR and workforce news and analysis for decision makers in Asia</p>
</header>
<nav aria-label="Sections" class="rv-wrap">${this.navLinks()}${this.subNav()}</nav>`;
  }

  // Row 1: Latest, topics, HR Calendar. A link keeps the chosen country, except on item pages (d.plain).
  navLinks() {
    const { topics, topic, country, section, plain, press } = this.d;
    const keep = plain ? '' : country;
    const a = (name, href, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}>${esc(name)}</a>`;
    return `<div class="rv-nav">${a('Latest', this.listUrl('', keep), !topic && !section && !plain)}${
      topics.map((t) => a(t.name, this.listUrl(t.slug, keep), topic === t.slug)).join('')}${
      a('HR Calendar', this.eventsUrl(keep), section === 'events')}${
      press ? a('Press Releases', this.L('/review?topic=press-releases'), section === 'press') : ''}</div>`;
  }

  // Row 2: countries. On the calendar the row filters the calendar; elsewhere a link keeps the chosen topic.
  subNav() {
    const { countries, topic, country, section, plain } = this.d;
    const cal = section === 'events' && !plain;
    const url = (slug) => (cal ? this.eventsUrl(slug) : this.listUrl(plain ? '' : topic, slug));
    const a = (name, slug, on) => `<a href="${url(slug)}"${on ? ' aria-current="page"' : ''}>${esc(name)}</a>`;
    return `<div class="rv-cnav">${a('All countries', '', !country && !plain)}${countries.map((c) => a(c.name, c.slug, country === c.slug)).join('')}</div>`;
  }

  footer() {
    const { topics, countries, press, house } = this.d;
    const col = (title, links) => `<div style="flex:1 1 140px"><div style="font-weight:700;color:${NAVY};margin-bottom:2px">${title}</div>${links.map(([n, h]) => `<a href="${h}">${esc(n)}</a>`).join('')}</div>`;
    return `<footer style="margin-top:56px;border-top:1px solid ${LINE}">
<div class="rv-wrap rv-foot" style="padding-top:28px;padding-bottom:28px">
<div class="rv-logo" style="font-size:22px">VRIAcademy <span>Review</span></div>
<p style="max-width:720px;margin-top:8px;font-size:13px;line-height:1.6;color:${MUTED}">Published by VRIAcademy. Every quotation credits its original source; copyright in quoted material remains with each publisher. Analysis is written by the VRIAcademy Review editors.</p>
<div style="display:flex;flex-wrap:wrap;gap:24px;margin-top:24px;font-size:13px;line-height:1.9">
${col('Topics', topics.map((t) => [t.name, this.listUrl(t.slug)]))}
${col('Countries', countries.map((c) => [c.name, this.listUrl('', c.slug)]))}
${col('More', [['HR Calendar', this.eventsUrl()]].concat(press ? [['All press releases', this.L('/review?topic=press-releases')]] : []))}
${col('VRIAcademy', [['Curriculum', this.A(house.links.courses)], ['Trainers', this.A(house.links.trainers)], ['Register Your Team', this.A(house.links.register)]])}
</div></div>
<div style="border-top:1px solid ${LINE2}"><div class="rv-wrap" style="padding-top:14px;padding-bottom:14px;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:12px;color:${SUB}">
<span>© ${sgt(this.d.now).getUTCFullYear()} VRIGroup. All rights reserved.</span><a style="color:${SUB}" href="${this.L('/review')}">Review</a><a style="color:${SUB}" href="${this.eventsUrl()}">HR Calendar</a><a style="color:${SUB}" href="${this.A(house.links.privacy)}">Privacy Policy</a>
</div></div></footer>`;
  }

  // ---------- House ads ----------
  // The next cohort is the first one that starts today or later (SGT). Without one, ads show no date and no year.
  houseFacts() {
    const h = this.d.house;
    const today = sgt(this.d.now).toISOString().slice(0, 10);
    const ahead = h.cohorts.filter((c) => c.start >= today).sort((a, b) => (a.start < b.start ? -1 : 1));
    const next = ahead[0] || null;
    const year = next ? next.start.slice(0, 4) : '';
    // "in one month" is only said when it is true of the cohort being advertised.
    const month = !next || (Date.parse(next.end) - Date.parse(next.start)) / 86400000 <= 31;
    return {
      ahead, next, title: 'VRIAcademy' + (year ? ' ' + year : ''), tag: 'ONLINE' + (year ? ' · ' + year : ''),
      from: 'FOR HR TEAMS' + (next ? ` · COHORTS FROM ${plainDay(next.start).toUpperCase()}` : ''),
      offer: `All five courses${month ? ' in one month' : ''}, at one price.`,
    };
  }

  leader() {
    const { title, tag, next } = this.ads;
    const h = this.d.house;
    return `<span class="rv-ad">ADVERTISEMENT</span>
<a class="rv-leader rv-house" href="${this.A(h.links.courses)}">
<span class="rv-leader-pic"><img src="${esc(h.picture)}" alt="" loading="lazy"><span class="rv-tag">${tag}</span></span>
<span class="rv-leader-text"><span style="flex:1 1 300px;min-width:0">
<span class="rv-line">LIVE ONLINE TRAINING FOR TEAMS ACROSS ASIA</span>
<span style="display:block;font-size:26px;font-weight:700;margin:4px 0 8px">${title}</span>
<span class="rv-facts">${next ? `<span>Next cohort</span><b>Starts ${plainDay(next.start)}${next.days ? ' · ' + esc(next.days) : ''}</b>` : ''}<span>Format</span><b>${esc(h.format)}</b></span>
</span><span class="rv-btn">See Course Details →</span></span></a>`;
  }

  wide() {
    const h = this.d.house;
    return `<span class="rv-ad">ADVERTISEMENT</span>
<a class="rv-wide rv-house" href="${this.A(h.links.register)}">
<span style="flex:1 1 520px;min-width:0">
<span style="display:block;font-size:11px;font-weight:700;letter-spacing:.1em;color:${ON_NAVY}">${this.ads.from}</span>
<span style="display:block;font-size:26px;font-weight:700;margin:6px 0">Train your team with VRIAcademy</span>
<span style="display:block;font-size:14px;line-height:1.5;color:#D5DEF5">${this.ads.offer} Live, in English, taught by trainers who teach at top Japanese companies, with an achievement test at the end.</span>
<span class="rv-chips">${h.courses.map((c, i) => `<span class="rv-chip"><i>${i + 1}</i>${esc(c.short)}</span>`).join('')}</span>
</span><span class="rv-btn white">Register Your Team →</span></a>`;
  }

  side() {
    return `<span class="rv-ad">ADVERTISEMENT</span>
<a class="rv-side rv-house" href="${this.A(this.d.house.links.register)}">
<span style="font-size:11px;font-weight:700;letter-spacing:.1em;color:${ON_NAVY}">${this.ads.from}</span>
<span style="font-size:22px;font-weight:700;line-height:1.25">Train your team with VRIAcademy</span>
<span style="font-size:13.5px;line-height:1.5;color:#D5DEF5">${this.ads.offer} Live, in English, with an achievement test at the end.</span>
<span class="rv-btn white">Register Your Team →</span></a>`;
  }

  courseBand() {
    const h = this.d.house;
    const { title, tag, ahead } = this.ads;
    const format = h.format.split(' · ').slice(0, 3).join(' · ').replace(/(\d+) min\b/, '$1 minutes each');
    return `<section class="rv-band" aria-label="${title}">
<div class="rv-band-l"><span class="rv-tag" style="background:#fff;color:${NAVY}">${tag}</span>
<ol>${h.courses.map((c, i) => `<li><span>Week ${i + 1}</span><b>${esc(c.name)}</b></li>`).join('')}<li><span>Then</span><b>${esc(h.after)}</b></li></ol></div>
<div class="rv-band-r"><div class="rv-serif" style="font-size:18px">VRIAcademy</div>
<span class="rv-line" style="margin-top:10px">LIVE ONLINE TRAINING FOR TEAMS ACROSS ASIA</span>
<div style="font-size:30px;font-weight:700;margin:4px 0 12px;color:${NAVY}">${title}</div>
<div class="rv-facts" style="gap:4px 16px;font-size:14px">${ahead.map((c) => `<span>${esc(c.name)}</span><b>Starts ${plainDay(c.start)}</b>`).join('')}<span>Format</span><b>${esc(format)}</b></div>
<p style="margin:14px 0 16px;font-size:14px;line-height:1.55;color:${BODY}">Practise the methods you read about here, live, with trainers who teach at top Japanese companies.</p>
<div style="display:flex;flex-wrap:wrap;gap:10px"><a class="rv-btn" href="${this.A(h.links.courses)}">See Course Details →</a><a class="rv-btn ghost" href="${this.A(h.links.register)}">Register Your Team</a></div>
</div></section>`;
  }

  // ---------- Article pieces ----------
  // The picture repeats the headline next to it, so it has empty alt text and is skipped by the keyboard.
  // The GUIDE tag is drawn here, not in the image; on a navy card it moves right, off the card's own label.
  pic(a, cls) {
    const card = !/\.jpe?g($|\?)/i.test(a.heroImage || '');
    return `<a class="rv-pic ${cls || ''}" href="${this.article(a)}" aria-hidden="true" tabindex="-1">${a.heroImage ? `<img src="${esc(a.heroImage)}" alt="" loading="lazy">` : `<span class="rv-ph">${esc(a.category)}</span>`}${
      a.articleType === 'guide' && cls !== 'rv-rel-img' ? `<span class="rv-guide${card ? ' on-card' : ''}">GUIDE</span>` : ''}</a>`;
  }
  title(a, tag, size, lh, cls) {
    return `<${tag} class="rv-serif ${cls || ''}" style="${size ? `font-size:${size}px;` : ''}${lh ? `line-height:${lh}` : ''}"><a href="${this.article(a)}">${esc(a.title)}</a></${tag}>`;
  }
  typeLine(a) {
    const one = (a.countries || []).length === 1 ? a.countries[0] : '';
    return `<div class="rv-meta" style="margin-top:4px">${[TYPE_NAME[a.articleType], one, date(a.publishAt)].filter(Boolean).map(esc).join(' · ')}</div>`;
  }
  shortLine(a) {
    return `<div style="font-size:11px;color:${SUB}">${shortDate(a.publishAt)} <span class="rv-kicker" style="display:inline;margin-left:6px">${esc(a.category)}</span></div>`;
  }

  // ---------- Front page ----------
  front() {
    const arts = this.d.articles || [];
    const releases = this.d.press ? this.d.releases || [] : [];
    // The lead and the two seconds are the newest articles that are not guides. Nothing is shown twice above the topic blocks.
    const news = arts.filter((a) => a.articleType !== 'guide');
    const lead = news[0] || arts[0];
    const seconds = news.slice(1, 3);
    const rest = arts.filter((a) => a !== lead && seconds.indexOf(a) < 0);
    const more = rest.slice(0, 2);
    const latest = rest.slice(2, 8);
    const behind = rest.slice(8).filter((a) => a.articleType === 'analysis' || a.articleType === 'explainer').slice(0, 4);
    const out = ['<main class="rv-wrap" style="padding-top:26px">'];
    if (!lead) out.push(`<p style="font-size:15px;color:${BODY}">No stories yet.</p>`);
    else {
      out.push(`<section class="rv-front" aria-label="Top stories">
<article>${this.pic(lead)}
<div class="rv-kicker" style="margin-top:14px">${esc(lead.category)} <span aria-hidden="true" style="color:#9AA3B2;margin:0 4px">/</span> <b>${esc(TYPE_NAME[lead.articleType])}</b></div>
<div style="margin:6px 0 8px">${this.title(lead, 'h1', 0, 0, 'rv-lead-title')}</div>
<p style="font-size:15px;line-height:1.6;color:${BODY}">${esc(lead.dek)}</p>
<div class="rv-meta" style="margin-top:10px">VRIAcademy Review editors · ${date(lead.publishAt)}${lead.readMin ? ` · ${lead.readMin} min read` : ''}</div>
${more.length ? `<div class="rv-more">${more.map((a) => `<div>${this.shortLine(a)}<div style="margin-top:4px">${this.title(a, 'h3', 17, 1.3)}</div></div>`).join('')}</div>` : ''}
</article>
<div style="display:flex;flex-direction:column;gap:24px">${seconds.map((a) => `<article>${this.pic(a)}
<span class="rv-kicker" style="margin-top:10px">${esc(a.category)}</span><div style="margin:4px 0 6px">${this.title(a, 'h3', 19, 1.25)}</div>
<p class="rv-dek">${esc(a.dek)}</p><div class="rv-meta" style="margin-top:6px">${date(a.publishAt)}</div></article>`).join('')}</div>
${latest.length ? `<aside class="rv-front-latest" aria-label="Latest"><h2 class="rv-label" style="padding-bottom:8px;border-bottom:2px solid ${NAVY}">Latest</h2>
<ol>${latest.map((a, i) => `<li style="padding:12px 0;${i < latest.length - 1 ? `border-bottom:1px solid ${LINE2}` : ''}">${this.shortLine(a)}<div style="margin-top:4px">${this.title(a, 'h3', 16, 1.3)}</div></li>`).join('')}</ol></aside>` : ''}
</section>`);
    }
    if (behind.length) {
      out.push(`<section style="margin-top:48px" aria-labelledby="rv-btn-h"><div class="rv-sechead rv-rule"><h2 id="rv-btn-h" class="rv-serif" style="font-size:28px">Behind the News</h2>
<p style="font-size:13px;color:${MUTED}">News in brief, plus our editors' analysis of what it means for your team</p></div>
<div class="rv-g4" style="margin-top:18px">${behind.map((a) => `<article>${this.pic(a)}<span class="rv-kicker" style="margin-top:10px">${esc(a.category)}</span>
<div style="margin:4px 0 6px">${this.title(a, 'h3', 18, 1.3)}</div><p class="rv-dek">${esc(a.dek)}</p></article>`).join('')}</div></section>`);
    }
    out.push(`<section aria-label="Advertisement" style="margin-top:48px">${this.wide()}</section>`);
    const blocks = this.d.topics.map((t) => [t, arts.filter((a) => a.category === t.name).slice(0, 3)]).filter((b) => b[1].length);
    if (blocks.length) out.push(`<section aria-label="Topics" class="rv-g3" style="margin-top:48px;gap:40px 32px">${blocks.map(([t, items]) => this.topicBlock(t, items)).join('')}</section>`);
    if (releases.length) {
      out.push(`<section style="margin-top:52px" aria-labelledby="rv-pr-h"><div class="rv-sechead rv-rule"><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px"><h2 id="rv-pr-h" class="rv-serif" style="font-size:24px">Press Releases</h2><span style="font-size:13px;color:${MUTED}">Supplied by companies via VRITIMES, not editorial content</span></div>
<a href="${this.L('/review?topic=press-releases')}" style="font-size:13px;font-weight:600;color:${ACCENT}">All press releases →</a></div>
<div class="rv-g4" style="margin-top:18px">${releases.slice(0, 4).map((r) => this.pressCard(r)).join('')}</div></section>`);
    }
    out.push(`<div style="margin-top:52px">${this.courseBand()}</div></main>`);
    return out.join('');
  }

  topicBlock(t, items) {
    const url = this.listUrl(t.slug);
    return `<div><div class="rv-rule" style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><h2 class="rv-serif" style="font-size:22px"><a href="${url}">${esc(t.name)}</a></h2><a href="${url}" aria-label="All ${esc(t.name)} stories" style="font-size:12.5px;font-weight:600;color:${ACCENT};white-space:nowrap">See all →</a></div>
<p style="margin:6px 0 14px;font-size:12.5px;line-height:1.5;color:${MUTED}">${esc(t.desc)}<br>For: ${esc(t.audience)}</p>
${this.pic(items[0])}
${items.map((a, i) => `<div style="${i ? `margin-top:14px;padding-top:14px;border-top:1px solid ${LINE2}` : 'margin-top:12px'}">${this.title(a, 'h3', i ? 17 : 18, 1.3)}${this.typeLine(a)}</div>`).join('')}</div>`;
  }

  pressCard(r) {
    const url = this.L('/review/press/' + r.slug);
    return `<article><a class="rv-pic" style="aspect-ratio:4/3;background:#EEF1F6" href="${url}" aria-hidden="true" tabindex="-1">${r.imageUrl ? `<img src="${esc(r.imageUrl)}" alt="" loading="lazy">` : ''}</a>
<span style="display:inline-block;margin-top:10px;font-size:10px;font-weight:700;letter-spacing:.08em;color:${NAVY};border:1px solid ${NAVY};padding:2px 6px">PRESS RELEASE</span>
<h3 class="rv-serif" style="margin:8px 0 4px;font-size:16px;line-height:1.3"><a href="${url}">${esc(r.title)}</a></h3>
<div class="rv-meta">${date(r.publishedDate)} · via VRITIMES</div></article>`;
  }

  // ---------- Topic, country and press-release lists ----------
  list() {
    const { d } = this;
    const press = d.section === 'press';
    const cards = press ? (d.releases || []).map((r) => this.pressCard(r)) : (d.articles || []).map((a) => `<article>${this.pic(a)}
<span class="rv-kicker" style="margin-top:12px">${esc(a.category)} <b>· ${esc(TYPE_NAME[a.articleType])}</b></span>
<div style="margin:5px 0 6px">${this.title(a, 'h2', 20, 1.28)}</div><p class="rv-dek" style="font-size:14px">${esc(a.dek)}</p>
<div class="rv-meta" style="margin-top:8px">${date(a.publishAt)}</div></article>`);
    // An ad after every six cards (two full rows), the leader and the wide ad in turn.
    const grid = cards.map((c, i) => c + ((i + 1) % 6 === 0 && i + 1 < cards.length ? `<div class="rv-full">${((i + 1) / 6) % 2 ? this.leader() : this.wide()}</div>` : '')).join('');
    return `<main class="rv-wrap" style="padding-top:30px">
<div class="rv-sechead" style="padding-bottom:16px;border-bottom:1px solid ${LINE}"><h1 class="rv-serif rv-h1">${esc(d.heading || '')}</h1>${d.intro ? `<span style="font-size:13px;color:${MUTED}">${esc(d.intro)}</span>` : ''}</div>
${cards.length ? `<div class="rv-g3" style="margin-top:24px">${grid}</div>` : this.emptyList()}
<section aria-label="Advertisement" style="margin-top:48px">${this.wide()}</section></main>`;
  }

  emptyList() {
    const { topics, countries, topic, country } = this.d;
    const t = topics.find((x) => x.slug === topic);
    const c = countries.find((x) => x.slug === country);
    const what = [t && t.name, c && inText(c.name)].filter(Boolean).join(' in ');
    const link = (href, text) => `<a href="${href}" style="font-weight:600;color:${ACCENT}">${esc(text)} →</a>`;
    const links = t && c ? [link(this.listUrl(t.slug), `All ${t.name} stories`), link(this.listUrl('', c.slug), `All stories for ${inText(c.name)}`)] : [link(this.L('/review'), 'All stories')];
    return `<div style="margin-top:24px;font-size:15px;line-height:1.6;color:${BODY}"><p>No stories yet${what ? ' for ' + esc(what) : ''}.</p><div style="display:flex;flex-wrap:wrap;gap:6px 24px;margin-top:10px;font-size:14px">${links.join('')}</div></div>`;
  }

  // ---------- Bottom of an article ----------
  related() {
    const { related = [], relatedTitle, audience = [] } = this.d;
    return `<div class="rv-wrap" style="margin-top:44px"><div class="rv-rule" style="display:flex;flex-wrap:wrap;gap:36px;padding-top:20px">
${related.length ? `<section style="flex:2 1 520px;min-width:0" aria-labelledby="rv-rel-h"><h2 id="rv-rel-h" class="rv-label" style="margin-bottom:12px">${esc(relatedTitle || 'Related')}</h2>
${related.map((a, i) => `<article style="display:flex;gap:16px;padding:12px 0;${i < related.length - 1 ? `border-bottom:1px solid ${LINE2}` : ''}">${this.pic(a, 'rv-rel-img')}
<div style="min-width:0"><span class="rv-kicker">${esc(a.category)}</span><div style="margin-top:4px">${this.title(a, 'h3', 18, 1.3)}</div></div></article>`).join('')}</section>` : ''}
<aside style="flex:1 1 260px;min-width:0">
${audience.length ? `<h2 class="rv-label" style="margin-bottom:10px">Written for</h2><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:22px">${audience.map((x) => `<span class="rv-aud">${esc(x)}</span>`).join('')}</div>` : ''}
${this.side()}</aside></div></div>`;
  }

  // ---------- HR events calendar ----------
  place(e) {
    if (e.own) return 'Online · live, in English';
    // Singapore is both city and country; a venue name that already holds the city is enough on its own.
    const parts = [e.venue, e.city, e.country].filter(Boolean);
    return parts.filter((p, i) => parts.indexOf(p) === i && !(i && parts[0] !== p && parts[0].indexOf(p) >= 0)).join(', ');
  }
  badge(kind) {
    return { confirmed: '<span class="ev-badge solid">Official</span>', ongoing: '<span class="ev-badge now">Now on</span>', cancelled: '<span class="ev-badge">Cancelled</span>' }[kind] || '<span class="ev-badge">Not announced</span>';
  }
  lastLine(e) {
    const l = e.last;
    return l && l.startDate ? `Previous edition: ${dateRange(l.startDate, l.endDate)}${l.venue ? ', ' + l.venue : ''}` : '';
  }

  eventRow(e, inMonth) {
    const url = this.L(EVENTS_PATH + '/' + e.slug);
    const dated = e.dateStatus === 'confirmed' && !!e.start;
    const a = ymd(e.start);
    // A cohort is a series of sessions: the list shows its first day.
    const end = e.own ? '' : e.end;
    const long = dated && !e.own && ymd(e.end) && ymd(e.end).m !== a.m;
    const big = dated ? dayRange(e.start, end) : (e.status === 'cancelled' ? '—' : 'TBA');
    const small = dated ? (inMonth ? dowRange(e.start, end) : `${MONTHS[a.m].slice(0, 3)} ${a.y}`) : (/(\d{4})$/.exec(e.slug) || [''])[0];
    const last = dated ? '' : this.lastLine(e);
    return `<article class="ev-row" data-country="${esc(e.country)}" data-type="${esc(e.type)}" data-status="${esc(e.dateStatus)}" data-q="${esc([e.name, e.organizer, e.venue, e.city, e.country].concat(e.tags || []).join(' ').toLowerCase())}">
<div class="ev-date"><div class="rv-serif" style="font-size:${long ? 18 : 28}px;line-height:${long ? 1.2 : 1};${dated ? '' : `color:${SUB}`}">${big}</div><div class="rv-meta" style="margin-top:5px">${small}</div></div>
<div class="ev-main"><h3 class="rv-serif" style="font-size:19px;line-height:1.3"><a href="${url}">${esc(e.name)}</a></h3>
<div style="font-size:13px;color:${BODY};margin-top:3px">${esc(this.place(e))}</div>${last ? `<div style="font-size:13px;color:${BODY};margin-top:2px">${esc(last)}</div>` : ''}
<div class="rv-meta" style="margin-top:2px">${esc(e.organizer)}</div>
<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><span class="ev-tag type">${EVENT_TYPE[e.type] || ''}</span>${(e.tags || []).map((t) => `<span class="ev-tag">${esc(t)}</span>`).join('')}</div></div>
<div class="ev-side">${this.badge(e.status === 'ongoing' || e.status === 'cancelled' ? e.status : e.dateStatus)}<a href="${url}" aria-label="Details: ${esc(e.name)}">Details →</a></div></article>`;
  }

  eventGroup(title, items, inMonth) {
    if (!items.length) return '';
    return `<section class="ev-group"><div class="rv-rule" style="display:flex;justify-content:space-between;align-items:baseline;margin-top:28px"><h2 class="rv-serif" style="font-size:24px">${esc(title)}</h2><span class="rv-meta ev-count">${plural(items.length, 'event')}</span></div>
${items.map((e) => this.eventRow(e, inMonth)).join('')}</section>`;
  }

  calendar() {
    const { d } = this;
    const all = d.events || [];
    const by = (...s) => all.filter((e) => s.indexOf(e.status) >= 0);
    const live = by('ongoing', 'upcoming');
    const months = [];
    live.forEach((e) => {
      const a = ymd(e.start);
      const title = `${MONTHS[a.m]} ${a.y}`;
      let g = months.find((m) => m.title === title);
      if (!g) { g = { title, items: [] }; months.push(g); }
      g.items.push(e);
    });
    const count = (k, v) => all.filter((e) => e[k] === v).length;
    const country = (d.countries.find((c) => c.slug === d.country) || {}).name || '';
    const places = d.countries.map((c) => c.name).concat(all.some((e) => e.country === 'Online') ? ['Online'] : []);
    const open = all.length - by('cancelled').length;
    const h2 = (t, mb) => `<h2 class="rv-label" style="margin-bottom:${mb}px">${t}</h2>`;
    const para = `font-size:13px;line-height:1.55;color:${BODY}`;
    const contact = esc(d.house.contact);
    return `<main class="rv-wrap" style="padding-top:30px">
<span class="rv-line">HR CALENDAR</span><h1 class="rv-serif rv-h1" style="margin:6px 0 8px">${esc(d.heading || 'Asia HR Events Calendar')}</h1>
${d.intro ? `<p style="max-width:640px;font-size:15px;line-height:1.6;color:${BODY}">${esc(d.intro)}</p>` : ''}
${all.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:12px;font-size:13px;color:${MUTED}"><span><strong style="color:${NAVY}">${open}</strong> ${open === 1 ? 'event' : 'events'}</span><span><strong style="color:${NAVY}">${live.length}</strong> upcoming with dates</span>${d.verified ? `<span>Last checked ${plainDay(d.verified)}</span>` : ''}</div>
<form class="ev-filter" role="search" aria-label="Filter events" style="margin-top:20px;background:${PANEL};border:1px solid ${LINE2};border-radius:4px;padding:18px 20px;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;flex-wrap:wrap;gap:16px">
<div style="flex:2 1 260px;min-width:0;display:flex;flex-direction:column;gap:6px"><label class="ev-lab" for="ev-q">Search</label><input id="ev-q" class="ev-input" type="search" placeholder="Event, organiser or venue" autocomplete="off"></div>
<div style="flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:6px"><label class="ev-lab" for="ev-country">Country</label><select id="ev-country" class="ev-input"><option value="">All countries</option>${places.map((p) => `<option${p === country ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></div></div>
<div role="group" aria-label="Type" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px"><span class="ev-lab" style="width:84px">Type</span><button type="button" class="ev-btn" data-type="" aria-pressed="true">All (${all.length})</button>${Object.keys(EVENT_TYPE).map((k) => `<button type="button" class="ev-btn" data-type="${k}" aria-pressed="false">${EVENT_TYPE[k]} (${count('type', k)})</button>`).join('')}</div>
<div role="group" aria-label="Date status" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px"><span class="ev-lab" style="width:84px">Date status</span>${[['confirmed', 'Official'], ['tba', 'Not announced']].map(([k, n]) => `<label class="ev-check"><input type="checkbox" value="${k}" checked>${n} (${count('dateStatus', k)})</label>`).join('')}</div>
</form>` : ''}
<div style="display:flex;flex-wrap:wrap;gap:0 36px;margin-top:8px">
<div style="flex:2 1 600px;min-width:0">
${months.map((m) => this.eventGroup(m.title, m.items, true)).join('')}
${this.eventGroup('Date not announced', by('tba'), false)}
${this.eventGroup('Past events', by('past'), false)}
${this.eventGroup('Cancelled', by('cancelled'), false)}
<p class="ev-none${all.length ? ' ev-hide' : ''}" role="status" style="margin-top:28px;font-size:15px;color:${BODY}">${all.length ? 'No events match these filters.' : 'No events listed yet.'}</p></div>
<aside aria-label="About this calendar" style="flex:1 1 260px;min-width:0;margin-top:28px">
<div class="rv-rule">${h2('About the date status', 12)}${this.badge('confirmed')}<p style="margin:8px 0 14px;${para}">Dates announced by the organiser on its website or in an official press release.</p>
${this.badge('tba')}<p style="margin-top:8px;${para}">The organiser has confirmed the event but not its dates. It is listed so you can plan ahead.</p></div>
<div class="rv-rule" style="margin-top:26px">${h2('Corrections and additions', 8)}<p style="margin-bottom:12px;${para}">Has a date changed, or is an event missing? Tell our editors.</p>
<a href="mailto:${contact}?subject=${encodeURIComponent('HR calendar correction')}" style="display:block;text-align:center;border:1.5px solid ${NAVY};border-radius:4px;padding:10px;font-size:13px;font-weight:600">${contact}</a></div>
<div style="margin-top:26px">${this.side()}</div></aside></div>
<div style="margin-top:52px">${this.courseBand()}</div></main>`;
  }

  // Filters: search, country, type, date status. Rows and groups are hidden with .ev-hide.
  bindCalendar() {
    const form = this.querySelector('.ev-filter');
    if (!form) return;
    const rows = [...this.querySelectorAll('.ev-row')];
    const q = form.querySelector('#ev-q');
    const country = form.querySelector('#ev-country');
    const boxes = [...form.querySelectorAll('input[type=checkbox]')];
    const btns = [...form.querySelectorAll('.ev-btn')];
    let type = '';
    const apply = () => {
      const text = q.value.trim().toLowerCase();
      const off = boxes.filter((b) => !b.checked).map((b) => b.value);
      let shown = 0;
      rows.forEach((r) => {
        const x = r.dataset;
        const ok = (!text || x.q.indexOf(text) >= 0) && (!country.value || x.country === country.value) && (!type || x.type === type) && off.indexOf(x.status) < 0;
        r.classList.toggle('ev-hide', !ok);
        if (ok) shown++;
      });
      this.querySelectorAll('.ev-group').forEach((g) => {
        const n = g.querySelectorAll('.ev-row:not(.ev-hide)').length;
        g.classList.toggle('ev-hide', !n);
        g.querySelector('.ev-count').textContent = plural(n, 'event');
      });
      this.querySelector('.ev-none').classList.toggle('ev-hide', shown > 0);
    };
    form.addEventListener('submit', (ev) => ev.preventDefault());
    q.addEventListener('input', apply);
    country.addEventListener('change', apply);
    boxes.forEach((b) => b.addEventListener('change', apply));
    btns.forEach((b) => b.addEventListener('click', () => {
      type = b.dataset.type;
      btns.forEach((o) => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      apply();
    }));
    apply(); // a country chosen in the URL is already selected
  }

  // ---------- Bottom of an event page ----------
  eventBottom() {
    const { d } = this;
    const e = d.event || {};
    const h = d.house;
    const others = d.related || [];
    const out = [];
    const ext = 'target="_blank" rel="noopener nofollow"';
    if (e.own) out.push(`<a class="rv-btn" href="${this.A(h.links.courses)}">See Course Details →</a><a class="rv-btn ghost" href="${this.A(h.links.register)}">Register Your Team</a>`);
    else if (/^https?:/.test(e.officialUrl || '')) out.push(`<a class="rv-btn" href="${esc(e.officialUrl)}" ${ext}>Visit the official site ↗</a>`);
    const a = ymd(e.start);
    // A cohort meets twice a week, so one all-day entry over the whole period would be wrong: no calendar link.
    if (e.dateStatus === 'confirmed' && a && !e.own) {
      const b = ymd(e.end) || a;
      const n = (x, add) => new Date(Date.UTC(x.y, x.m, x.d + add)).toISOString().slice(0, 10).replace(/-/g, '');
      out.push(`<a class="rv-btn ghost" ${ext} href="${esc(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.name)}&dates=${n(a, 0)}/${n(b, 1)}&location=${encodeURIComponent(this.place(e))}&details=${encodeURIComponent(e.officialUrl || '')}`)}">Add to calendar</a>`);
    }
    out.push(`<a class="rv-btn ghost" href="mailto:${esc(h.contact)}?subject=${encodeURIComponent('HR calendar correction: ' + (e.name || ''))}">Report a correction</a>`);
    const all = `<a href="${this.eventsUrl()}" style="font-size:13px;font-weight:600;color:${ACCENT}">See the full calendar →</a>`;
    return `<div class="rv-wrap" style="margin-top:28px"><div style="display:flex;flex-wrap:wrap;gap:10px">${out.join('')}</div>
${others.length ? `<section class="rv-rule" style="margin-top:44px;padding-top:20px"><div class="rv-sechead"><h2 class="rv-label">Other events</h2>${all}</div>
${others.map((r) => `<article style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:14px 0;border-bottom:1px solid ${LINE2}"><div style="flex:1 1 260px;min-width:0"><h3 class="rv-serif" style="font-size:18px;line-height:1.3"><a href="${this.L(EVENTS_PATH + '/' + r.slug)}">${esc(r.name)}</a></h3>
<div style="margin-top:3px;font-size:13px;color:${BODY}">${esc([r.dateStatus === 'confirmed' ? dateRange(r.start, r.end) : this.lastLine(r), this.place(r)].filter(Boolean).join(' · '))}</div></div>${this.badge(r.status === 'ongoing' ? 'ongoing' : r.dateStatus)}</article>`).join('')}</section>` : `<p style="margin-top:24px">${all}</p>`}
</div>${e.own ? '' : this.wrap(this.courseBand(), 52)}`;
  }
}

if (!customElements.get('review-ui')) customElements.define('review-ui', ReviewUi);
