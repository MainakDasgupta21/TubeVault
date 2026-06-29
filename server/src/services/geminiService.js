import { GoogleGenerativeAI } from '@google/generative-ai';
import ApiError from '../utils/ApiError.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

const isConfigured = () => Boolean(process.env.GEMINI_API_KEY);

// Lazily create a single client/model instance once the key is present.
let cachedModel = null;
const getModel = () => {
  if (!cachedModel) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    cachedModel = genAI.getGenerativeModel({ model: MODEL });
  }
  return cachedModel;
};

// Low-level call via the official @google/generative-ai SDK. Errors are caught,
// logged, and re-thrown as a clean ApiError so the server never crashes.
const callGemini = async (prompt) => {
  if (!isConfigured()) {
    throw ApiError.badRequest('Gemini AI is not configured. Set GEMINI_API_KEY to enable AI features.');
  }
  try {
    const result = await getModel().generateContent(prompt);
    const text = result?.response?.text();
    if (!text) throw ApiError.badRequest('Gemini returned an empty response');
    return text.trim();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.error('[gemini] request failed:', err.message);
    throw new ApiError(502, `Gemini request failed: ${err.message}`);
  }
};

const buildContext = (video) =>
  [
    `Title: ${video.title}`,
    `Channel: ${video.channel || 'Unknown'}`,
    video.duration ? `Duration: ${video.duration}` : '',
    video.description ? `Description: ${video.description.slice(0, 4000)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

export const summarizeVideo = async (video) => {
  const prompt = `You are a concise learning assistant. Based on the YouTube video metadata below, write ONE short paragraph (3-5 sentences) summarizing what the viewer will learn. Avoid filler.\n\n${buildContext(
    video
  )}`;
  return { summary: await callGemini(prompt) };
};

export const generateNotes = async (video) => {
  const prompt = `Based on the YouTube video metadata below, produce study notes.\nReturn STRICT JSON only (no markdown fences) with this shape:\n{"keyConcepts": ["..."], "interviewQuestions": ["q1","q2","q3"]}\nProvide 5-8 key concepts and exactly 3 interview questions.\n\n${buildContext(
    video
  )}`;
  const raw = await callGemini(prompt);
  return parseJSON(raw, { keyConcepts: [], interviewQuestions: [] });
};

export const generateTags = async (video) => {
  const prompt = `Based on the YouTube video metadata below, suggest 5-8 relevant lowercase topic/tech tags.\nReturn STRICT JSON only (no markdown fences): {"tags": ["tag1","tag2"]}\n\n${buildContext(
    video
  )}`;
  const raw = await callGemini(prompt);
  const parsed = parseJSON(raw, { tags: [] });
  return { tags: (parsed.tags || []).map((t) => String(t).toLowerCase().trim()).filter(Boolean) };
};

export const categorizeVideo = async (video, categoryNames = []) => {
  const list = categoryNames.length
    ? `Choose the single best fit from this list: ${categoryNames.join(', ')}.`
    : 'Suggest a single concise category name.';
  const prompt = `Based on the YouTube video metadata below, pick the most appropriate category. ${list}\nReturn STRICT JSON only (no markdown fences): {"category": "name"}\n\n${buildContext(
    video
  )}`;
  const raw = await callGemini(prompt);
  const parsed = parseJSON(raw, { category: '' });
  return { category: String(parsed.category || '').trim() };
};

// Tolerant JSON parse: strips ```json fences and falls back to a default.
function parseJSON(text, fallback) {
  try {
    const cleaned = text
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : cleaned);
  } catch {
    return fallback;
  }
}

export const geminiConfigured = isConfigured;

export default {
  summarizeVideo,
  generateNotes,
  generateTags,
  categorizeVideo,
  geminiConfigured: isConfigured,
};
