// Invented stories and events, only for checking the layout (preview/?sample=1). Never published.
import { TOPICS, COUNTRIES } from 'public/reviewConfig.js';

const TITLES = [
  'Sample Story With a Headline of Ordinary Length for Checking the Page Layout, Part',
  'A Shorter Sample Headline for the Layout, Part',
  'Sample Story With a Long Headline That Runs to Several Lines in a Narrow Column So the Layout Can Be Checked Properly, Part',
];
export function make(now) {
  const types = ['explainer', 'analysis', 'news', 'guide'];
  const articles = Array.from({ length: 42 }, (x, i) => {
    const t = TOPICS[i % 6];
    const type = i % 6 > 2 ? (i % 12 === 4 ? 'analysis' : 'guide') : types[(i + (i / 6 | 0)) % 3];
    const pic = type === 'guide' ? (i % 4 ? 'illustration.jpg' : 'title.png') : (i % 5 === 1 ? 'illustration-number.jpg' : 'number.png');
    return {
      slug: `sample-${i + 1}`, title: `${TITLES[i % 3]} ${i + 1}`, category: t.name, articleType: type,
      countries: type === 'guide' ? [] : (i % 7 === 0 ? ['Vietnam', 'Singapore'] : [COUNTRIES[(i * 5 + (i / 6 | 0)) % 6].name]),
      dek: 'A sample lead of two sentences, long enough to fill three or four lines in a card. It says nothing about any real rule, company or person.',
      summaryHtml: '', analysisHtml: '<p>' + 'word '.repeat(700) + '</p>', actionHtml: '', faqHtml: '',
      publishAt: new Date(now.getTime() - (i * 9 + 1) * 3600000).toISOString(), heroImage: './sample-images/' + pic, audience: ['HR Director', 'Payroll Lead', 'CFO'],
    };
  });
  const y = now.getUTCFullYear() + (now.getUTCMonth() >= 6 ? 1 : 0);
  const d = (s) => (s ? new Date(s + 'T00:00:00+08:00') : null);
  const ev = (slug, title, country, city, venue, start, end, more) => ({
    slug: `${slug}-${y}`, title: `${title} ${y}`, type: 'conference', isOwnEvent: false, country, city, venue, organizer: 'Sample Organiser', startDate: d(start), endDate: d(end),
    dateStatus: start ? 'confirmed' : 'tba', tags: ['HR technology', 'AI'], relevance: 'A', officialUrl: 'https://example.org/', verifiedAt: now, ...more,
  });
  const own = { type: 'live-training', isOwnEvent: true, organizer: 'VRIAcademy', tags: ['Work skills'] };
  return { articles, events: [
    ev('sample-cohort-1', 'Sample Cohort 1 ·', 'Online', 'Online', '', `${y}-01-12`, `${y}-02-11`, own),
    ev('sample-day', 'Sample HR Day', 'Singapore', 'Singapore', '', `${y}-03-03`, `${y}-03-03`),
    ev('sample-summit', 'Sample HR Leaders Summit', 'Indonesia', 'Bali', 'Sample Resort Hall', `${y}-04-28`, `${y}-04-29`),
    ev('sample-expo', 'Sample HR Expo', 'Malaysia', 'Kuala Lumpur', 'Sample Convention Centre', `${y}-06-30`, `${y}-07-02`),
    ev('sample-forum', 'Sample HR Forum', 'Thailand', 'Bangkok', '', '', '', { lastEditionJson: JSON.stringify({ startDate: `${y - 1}-05-05`, endDate: `${y - 1}-05-06`, venue: 'Sample Hall' }) }),
    ev('sample-past', 'Sample Past Congress', 'Vietnam', 'Hanoi', 'Sample Hall', `${y - 2}-05-05`, `${y - 2}-05-06`),
  ] };
}
