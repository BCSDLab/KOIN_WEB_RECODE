import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAnalyticsConfig, PRODUCTION_MEASUREMENT_ID } from '../validate-analytics-env.mjs';

const production = {
  NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: PRODUCTION_MEASUREMENT_ID,
  NEXT_PUBLIC_GTM_ID: 'GTM-TEST123',
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'production',
};

test('approved production destination succeeds', () => assert.doesNotThrow(() => validateAnalyticsConfig(production)));
test('missing GA config is rejected before deployment', () =>
  assert.throws(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: '' })));
test('numeric stream ID is not a measurement ID', () =>
  assert.throws(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: '7948972759' })));
test('stage GA destination cannot receive production data', () =>
  assert.throws(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: 'G-STAGE123' })));
test('malformed configured GTM ID is rejected', () =>
  assert.throws(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_GTM_ID: 'invalid' })));
test('direct GA remains supported without a GTM container', () =>
  assert.doesNotThrow(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_GTM_ID: '' })));
test('stage keeps its own valid measurement ID', () =>
  assert.doesNotThrow(() =>
    validateAnalyticsConfig({
      ...production,
      NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: 'G-STAGE123',
      NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'stage',
    }),
  ));
test('unknown deployment environment is rejected', () =>
  assert.throws(() => validateAnalyticsConfig({ ...production, NEXT_PUBLIC_SENTRY_ENVIRONMENT: '' })));
