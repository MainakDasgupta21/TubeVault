import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

// Only register the Google strategy when credentials are present so the app
// still boots in environments without OAuth configured.
export const isGoogleConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const initPassport = () => {
  if (!isGoogleConfigured()) {
    console.warn('[passport] Google OAuth not configured; /api/auth/google disabled.');
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          process.env.GOOGLE_CALLBACK_URL ||
          'http://localhost:5000/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          const avatar = profile.photos?.[0]?.value || '';

          let user = await User.findOne({
            $or: [{ googleId: profile.id }, ...(email ? [{ email }] : [])],
          });

          if (user) {
            // Link the Google account if the user originally registered by email.
            if (!user.googleId) {
              user.googleId = profile.id;
              if (!user.avatar) user.avatar = avatar;
              await user.save();
            }
          } else {
            user = await User.create({
              name: profile.displayName || email?.split('@')[0] || 'TubeVault User',
              email,
              googleId: profile.id,
              avatar,
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
};

export default passport;
