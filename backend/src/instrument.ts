// Error monitoring. Must be imported before everything else in index.ts.
// Does nothing when SENTRY_DSN is not set.
import 'dotenv/config';
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
  // never collect user details, cookies, headers, bodies (user code) or query values
  dataCollection: {
    userInfo: false, cookies: false, httpHeaders: false, httpBodies: [],
    urlQueryParams: false, databaseQueryData: false, stackFrameVariables: false,
  },
});

export { Sentry };