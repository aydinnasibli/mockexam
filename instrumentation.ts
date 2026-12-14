/**
 * Server + edge instrumentation.
 *
 * `onRequestError` from @posthog/next captures errors thrown in Server
 * Components, route handlers, server actions and the proxy, linking each to the
 * originating session and user. This is the server half of what Sentry's
 * `captureRequestError` used to do.
 */
import { onRequestError as reportRequestError } from '@posthog/next';

/*
 * Server render errors go to PostHog in production only. A dev server shares
 * the production project key, so without this gate every error hit while
 * editing locally (a half-saved import, say) landed in the live error tracker
 * as a production issue. The browser SDK already opts out in development;
 * see instrumentation-client.ts.
 */
export const onRequestError: typeof reportRequestError = async (...args) => {
  if (process.env.NODE_ENV === 'development') return;
  return reportRequestError(...args);
};

export async function register() {
  // Nothing runtime-specific to set up: the PostHog server client is created
  // lazily per request in lib/posthog/server.ts.
}
