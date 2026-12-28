// Error monitoring. Does nothing when VITE_SENTRY_DSN is not set.
import * as Sentry from '@sentry/react';

const dsn = (import.meta as any).env.VITE_SENTRY_DSN as string | undefined;

Sentry.init({
  dsn,
  environment: (import.meta as any).env.MODE,
  // never collect user details, cookies, headers, bodies (user code) or query values
  dataCollection: {
    userInfo: false, cookies: false, httpHeaders: false, httpBodies: [],
    urlQueryParams: false, databaseQueryData: false, stackFrameVariables: false,
  },
});

// open the site with ?sentry-test to send one test error
if (dsn && new URLSearchParams(window.location.search).has('sentry-test')) {
  setTimeout(() => { throw new Error('Sentry frontend test'); });
}