// Validates environment configuration at startup.
//
// Critical vars cause a hard failure (the app cannot function without them).
// Optional vars only disable a specific integration, so we warn instead of
// throwing — TubeVault is designed to run (with graceful fallbacks) without
// YouTube/Gemini/Google keys for local development and demos.

const REQUIRED = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];

const OPTIONAL = [
  { key: 'YOUTUBE_API_KEY', feature: 'YouTube metadata (falls back to oEmbed)' },
  { key: 'GEMINI_API_KEY', feature: 'AI assistant features' },
  { key: 'GOOGLE_CLIENT_ID', feature: 'Google OAuth login' },
  { key: 'GOOGLE_CLIENT_SECRET', feature: 'Google OAuth login' },
];

let validated = false;

export const validateEnv = () => {
  if (validated) return;

  const missing = REQUIRED.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Set them in server/.env before starting the server.'
    );
  }

  OPTIONAL.forEach(({ key, feature }) => {
    if (!process.env[key]) {
      console.warn(`[env] ${key} not set — ${feature} disabled.`);
    }
  });

  validated = true;
};

export default validateEnv;
