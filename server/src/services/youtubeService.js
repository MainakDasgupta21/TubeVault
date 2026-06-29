import axios from 'axios';
import ApiError from '../utils/ApiError.js';

// ---- In-memory cache (videoId -> { data, expires }) for 24h ----
const cache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000;

const getCached = (id) => {
  const entry = cache.get(id);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    cache.delete(id);
    return null;
  }
  return entry.data;
};

const setCached = (id, data) => {
  cache.set(id, { data, expires: Date.now() + CACHE_TTL });
};

// Extract the 11-char video id from any common YouTube URL format (or a raw id).
export const extractVideoId = (input) => {
  if (!input) return null;
  const str = String(input).trim();

  // Already a raw id.
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const m = str.match(re);
    if (m) return m[1];
  }
  return null;
};

// Convert ISO 8601 duration (PT1H2M3S) to total seconds.
export const isoDurationToSeconds = (iso) => {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  const h = parseInt(m[1] || '0', 10);
  const min = parseInt(m[2] || '0', 10);
  const s = parseInt(m[3] || '0', 10);
  return h * 3600 + min * 60 + s;
};

// Convert ISO 8601 duration (PT1H2M3S) to "H:MM:SS" / "M:SS".
export const formatISODuration = (iso) => {
  if (!iso) return '';
  const total = isoDurationToSeconds(iso);
  const h = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
};

const pickThumbnail = (thumbs = {}) =>
  thumbs.maxres?.url ||
  thumbs.standard?.url ||
  thumbs.high?.url ||
  thumbs.medium?.url ||
  thumbs.default?.url ||
  '';

// Fetch metadata from the YouTube Data API v3. Falls back to oEmbed (no key) when
// the API key is not configured so the app still works in dev.
export const fetchVideoMetadata = async (url) => {
  const videoId = extractVideoId(url);
  if (!videoId) throw ApiError.badRequest('Could not extract a valid YouTube video ID from the URL');

  const cached = getCached(videoId);
  if (cached) return cached;

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (apiKey) {
    try {
      const { data } = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: { part: 'snippet,contentDetails', id: videoId, key: apiKey },
        timeout: 10000,
      });
      const item = data.items?.[0];
      if (!item) throw ApiError.notFound('Video not found on YouTube');

      const result = {
        youtubeId: videoId,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        title: item.snippet.title,
        thumbnail: pickThumbnail(item.snippet.thumbnails),
        channel: item.snippet.channelTitle,
        description: item.snippet.description,
        duration: formatISODuration(item.contentDetails.duration),
        durationSeconds: isoDurationToSeconds(item.contentDetails.duration),
        publishedAt: item.snippet.publishedAt,
      };
      setCached(videoId, result);
      return result;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      // fall through to oEmbed fallback on API error
      console.warn('[youtube] Data API failed, falling back to oEmbed:', err.message);
    }
  }

  // ---- Fallback: oEmbed (no API key, limited fields) ----
  try {
    const { data } = await axios.get('https://www.youtube.com/oembed', {
      params: { url: `https://www.youtube.com/watch?v=${videoId}`, format: 'json' },
      timeout: 10000,
    });
    const result = {
      youtubeId: videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: data.title,
      thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      channel: data.author_name || '',
      description: '',
      duration: '',
      durationSeconds: 0,
      publishedAt: null,
    };
    setCached(videoId, result);
    return result;
  } catch (err) {
    throw ApiError.badRequest(
      'Unable to fetch video metadata. Check the URL or configure YOUTUBE_API_KEY.'
    );
  }
};

export default { extractVideoId, formatISODuration, isoDurationToSeconds, fetchVideoMetadata };
