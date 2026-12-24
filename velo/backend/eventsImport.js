// backend/eventsImport.js
// VRIAcademy Review: imports the HR events database (events.json) into ReviewEvents.
// Runs from backend/jobs.config every hour. Entries are upserted by slug and never deleted
// (past editions stay online as the archive).

import { fetch } from 'wix-fetch';
import wixData from 'wix-data';

const EVENTS_URL = 'https://raw.githubusercontent.com/yuiichirosasaki-afk/vriacademy-review-content/main/events.json';
const OPTS = { suppressAuth: true };
const COLLECTION = 'ReviewEvents';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toDate(s) {
  return s ? new Date(s + 'T00:00:00+08:00') : null;
}

// '2026-12-24' → '24 December 2026'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : s;
}

export async function importEvents() {
  const res = await fetch(EVENTS_URL + '?t=' + Date.now(), { method: 'get' });
  if (!res.ok) throw new Error('events.json HTTP ' + res.status);
  const feed = await res.json();
  return upsertEvents(feed.events || []);
}

// Manual import: run from the Velo code panel with an array of entries as the parameter.
export async function importEventsManual(list) {
  return upsertEvents(list || []);
}

async function upsertEvents(list) {
  let inserted = 0, updated = 0;
  for (const e of list) {
    const sourcesHtml = '<ol>' + (e.sources || []).map((s) =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.name)}</a> — ${esc(s.title)}${s.date ? ', ' + esc(longDate(s.date)) : ''}</li>`
    ).join('') + '</ol>';

    const item = {
      title: e.name,
      slug: e.slug,
      seriesId: e.seriesId,
      isOwnEvent: !!e.isOwnEvent,
      type: e.type,
      country: e.country,
      city: e.city,
      venue: e.venue || '',
      organizer: e.organizer,
      startDate: toDate(e.startDate),
      endDate: toDate(e.endDate),
      dateStatus: e.dateStatus,
      status: e.status,
      tags: e.tags || [],
      relevance: e.relevance,
      admission: e.admission,
      exhibitorsJson: e.exhibitors ? JSON.stringify(e.exhibitors) : '',
      visitorsJson: e.visitors ? JSON.stringify(e.visitors) : '',
      lastEditionJson: e.lastEdition ? JSON.stringify(e.lastEdition) : '',
      officialUrl: e.officialUrl,
      sourcesHtml,
      sourcesJson: JSON.stringify(e.sources || []),
      verifiedAt: toDate(e.verifiedAt),
      summaryHtml: e.summaryHtml || '',
      faqHtml: e.faqHtml || '',
      seoTitle: e.seoTitle || e.name,
      seoDescription: e.seoDescription || ''
    };

    const found = await wixData.query(COLLECTION).eq('slug', e.slug).limit(1).find(OPTS);
    if (found.items[0]) {
      await wixData.update(COLLECTION, { ...found.items[0], ...item }, OPTS);
      updated++;
    } else {
      await wixData.insert(COLLECTION, item, OPTS);
      inserted++;
    }
  }
  return { inserted, updated };
}
