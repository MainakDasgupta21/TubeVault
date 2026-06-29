// Helpers to serialize a user's library to JSON / CSV.

export const buildExportPayload = ({ user, videos, categories, collections, revisions }) => ({
  exportedAt: new Date().toISOString(),
  version: 1,
  user: { name: user.name, email: user.email },
  categories,
  collections,
  videos,
  revisions,
});

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = Array.isArray(value) ? value.join('; ') : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

export const videosToCSV = (videos) => {
  const headers = [
    'title',
    'url',
    'youtubeId',
    'channel',
    'duration',
    'watchStatus',
    'difficulty',
    'favorite',
    'revisionCount',
    'tags',
    'notes',
    'createdAt',
  ];
  const rows = videos.map((v) =>
    headers
      .map((h) => csvEscape(typeof v[h] === 'object' && !Array.isArray(v[h]) ? JSON.stringify(v[h]) : v[h]))
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
};
