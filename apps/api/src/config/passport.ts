import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import env from './env';

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${env.API_URL}/api/auth/google/callback`,
        scope: ['profile', 'email'],
      },
      (
        _accessToken: string,
        _refreshToken: string,
        profile: { id: string; emails?: { value: string }[]; name?: { givenName?: string; familyName?: string }; photos?: { value: string }[] },
        done: (error: unknown, user?: unknown) => void,
      ) => {
        done(null, {
          provider: 'google',
          providerId: profile.id,
          email: profile.emails?.[0]?.value,
          firstName: profile.name?.givenName,
          lastName: profile.name?.familyName,
          avatarUrl: profile.photos?.[0]?.value,
        });
      },
    ),
  );
}

if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
        callbackURL: `${env.API_URL}/api/auth/github/callback`,
        scope: ['user:email'],
      },
      (
        _accessToken: string,
        _refreshToken: string,
        profile: { id: string; emails?: { value: string }[]; username?: string; photos?: { value: string }[] },
        done: (error: unknown, user?: unknown) => void,
      ) => {
        done(null, {
          provider: 'github',
          providerId: profile.id,
          email: profile.emails?.[0]?.value,
          firstName: profile.username,
          avatarUrl: profile.photos?.[0]?.value,
        });
      },
    ),
  );
}

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj: unknown, done) => {
  done(null, obj);
});

export default passport;
