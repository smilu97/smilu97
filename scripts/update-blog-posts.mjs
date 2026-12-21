import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RSS_URL = 'https://smilu97.github.io/rss.xml';
const MAX_POSTS = 6;
const EXCLUDED_SLUGS = ['guard-ring'];
const EXCLUDED_CATEGORIES = new Set(['일상']);

const START_MARKER = '<!-- BLOG-POST-LIST:START -->';
const END_MARKER = '<!-- BLOG-POST-LIST:END -->';

const __dirname = dirname(fileURLToPath(import.meta.url));
const README_PATH = resolve(__dirname, '..', 'README.md');

const KST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function stripCdata(value) {
  return value.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1');
}

function decodeXmlEntities(value) {
  const named = {
    quot: '"',
    apos: "'",
    lt: '<',
    gt: '>',
    amp: '&',
  };
  return value.replace(/&(#x[0-9a-fA-F]+|#\d+|quot|apos|lt|gt|amp);/g, (match, entity) => {
    if (entity.startsWith('#x')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
    }
    if (entity.startsWith('#')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
    }
    return named[entity] ?? match;
  });
}

function cleanText(raw) {
  return decodeXmlEntities(stripCdata(raw.trim())).replace(/\s+/g, ' ').trim();
}

function extractTag(block, tagName) {
  const match = block.match(new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return match ? cleanText(match[1]) : '';
}

function extractAllTags(block, tagName) {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  const values = [];
  for (const match of block.matchAll(regex)) {
    const cleaned = cleanText(match[1]);
    if (cleaned) values.push(cleaned);
  }
  return values;
}

function formatKstDate(pubDate) {
  const timestamp = Date.parse(pubDate);
  if (Number.isNaN(timestamp)) {
    throw new Error(`Invalid pubDate in RSS feed: ${pubDate}`);
  }
  return {
    timestamp,
    date: KST_DATE_FORMATTER.format(new Date(timestamp)),
  };
}

function escapeMarkdownLinkText(text) {
  return text.replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

function parseTechnicalPosts(xml) {
  const items = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;

  for (const match of xml.matchAll(itemRegex)) {
    const block = match[1];
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    const pubDate = extractTag(block, 'pubDate');
    const categories = extractAllTags(block, 'category');

    if (!title || !link || !pubDate) continue;
    if (categories.some((cat) => EXCLUDED_CATEGORIES.has(cat))) continue;
    if (EXCLUDED_SLUGS.some((slug) => link.includes(`/${slug}`))) continue;
    if (categories.length > 0 && !categories.includes('기술')) continue;

    const { timestamp, date } = formatKstDate(pubDate);
    items.push({ title, link, date, timestamp });
  }

  return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, MAX_POSTS);
}

async function main() {
  const response = await fetch(RSS_URL, {
    headers: { 'user-agent': 'smilu97-profile-readme-updater' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${RSS_URL}: HTTP ${response.status} ${response.statusText}`);
  }

  const xml = await response.text();
  const posts = parseTechnicalPosts(xml);
  if (posts.length === 0) {
    throw new Error('No technical posts parsed from RSS feed; aborting README update.');
  }

  const listMarkdown = posts
    .map((post) => `- \`${post.date}\` · [${escapeMarkdownLinkText(post.title)}](${post.link})`)
    .join('\n');

  const readme = await readFile(README_PATH, 'utf8');
  const startIndex = readme.indexOf(START_MARKER);
  const endIndex = readme.indexOf(END_MARKER);

  if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
    throw new Error(`Missing or invalid markers (${START_MARKER} ... ${END_MARKER}) in README.md`);
  }

  const before = readme.slice(0, startIndex + START_MARKER.length);
  const after = readme.slice(endIndex);
  const updated = `${before}\n${listMarkdown}\n${after}`;

  if (updated === readme) {
    console.log(`README.md is already up to date (${posts.length} posts).`);
    return;
  }

  await writeFile(README_PATH, updated, 'utf8');
  console.log(`Updated README.md with ${posts.length} posts:`);
  for (const post of posts) {
    console.log(`  - ${post.date} ${post.title}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
