// backend/setupCollections.js
// Run once from the Velo code panel to create the CMS collections of VRIAcademy Review.
// Every field the importers write is defined here (tests/check_velo.mjs compares the two).

import { collections } from 'wix-data.v2';
import { elevate } from 'wix-auth';

const createCollection = elevate(collections.createDataCollection);
const permissions = { read: 'ANYONE', insert: 'ADMIN', update: 'ADMIN', remove: 'ADMIN' };

const text = (key, displayName) => ({ key, displayName, type: 'TEXT' });
const rich = (key, displayName) => ({ key, displayName, type: 'RICH_TEXT' });
const date = (key, displayName) => ({ key, displayName, type: 'DATETIME' });
const link = (key, displayName) => ({ key, displayName, type: 'URL' });
const list = (key, displayName) => ({ key, displayName, type: 'ARRAY_STRING' });

function create(_id, displayName, fields) {
  return createCollection({ _id, displayName, permissions, fields })
    .then(() => _id + ' created').catch((e) => _id + ': ' + e.message);
}

// ReviewArticles and ReviewEvents.
export async function setupCollections() {
  return [
    await create('ReviewArticles', 'Review Articles', [
      text('title', 'Title'),
      text('slug', 'Slug'),
      text('category', 'Topic'),
      list('countries', 'Countries'),
      text('articleType', 'Article type (news/analysis/explainer/guide)'),
      text('dek', 'Lead'),
      rich('summaryHtml', 'News in Brief'),
      rich('analysisHtml', 'Behind the News'),
      rich('actionHtml', 'What It Means for You'),
      rich('faqHtml', 'FAQ'),
      text('dataFigure', 'Data figure'),
      text('dataLabel', 'Data label'),
      text('dataSource', 'Data source'),
      list('audience', 'Written for'),
      list('tags', 'Tags'),
      rich('sourcesHtml', 'Sources'),
      text('sourcesJson', 'Sources (JSON)'),
      text('heroImage', 'Hero image URL'),
      text('chartJson', 'Chart (JSON)'),
      text('seoTitle', 'SEO title'),
      text('seoDescription', 'SEO description'),
      date('publishAt', 'Publish at'),
      text('language', 'Language')
    ]),
    await create('ReviewEvents', 'Review Events', [
      text('title', 'Name'),
      text('slug', 'Slug'),
      text('seriesId', 'Series'),
      { key: 'isOwnEvent', displayName: 'VRIAcademy cohort', type: 'BOOLEAN' },
      text('type', 'Type (conference/live-training)'),
      text('country', 'Country'),
      text('city', 'City'),
      text('venue', 'Venue'),
      text('organizer', 'Organiser'),
      date('startDate', 'Start date'),
      date('endDate', 'End date'),
      text('dateStatus', 'Date status (confirmed/tba/cancelled)'),
      text('status', 'Status (upcoming/ongoing/past/tba/cancelled)'),
      list('tags', 'Tags'),
      text('relevance', 'Relevance (A/B, sort only)'),
      text('admission', 'Admission'),
      text('exhibitorsJson', 'Exhibitors (JSON)'),
      text('visitorsJson', 'Visitors (JSON)'),
      text('lastEditionJson', 'Last edition (JSON)'),
      link('officialUrl', 'Official site'),
      rich('sourcesHtml', 'Sources'),
      text('sourcesJson', 'Sources (JSON)'),
      date('verifiedAt', 'Verified at'),
      rich('summaryHtml', 'Overview'),
      rich('faqHtml', 'FAQ'),
      text('seoTitle', 'SEO title'),
      text('seoDescription', 'SEO description')
    ])
  ];
}

// D7: only when press releases are switched on.
export async function setupPressCollection() {
  return create('ReviewPressReleases', 'Review Press Releases', [
    text('title', 'Title'),
    text('slug', 'Slug'),
    text('excerpt', 'Excerpt'),
    rich('bodyHtml', 'Body'),
    link('imageUrl', 'Image URL'),
    link('sourceUrl', 'VRITIMES URL (canonical)'),
    text('guid', 'GUID'),
    date('publishedDate', 'Published')
  ]);
}
