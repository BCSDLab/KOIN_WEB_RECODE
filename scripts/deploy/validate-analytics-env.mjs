import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// GA 관리 화면의 KOIN_PRODUCTION / koin_web / stream 7948972759.
export const PRODUCTION_MEASUREMENT_ID = 'G-2DR7BJZMP9';

export function validateAnalyticsConfig(config) {
  const gaId = config.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim() ?? '';
  const gtmId = config.NEXT_PUBLIC_GTM_ID?.trim() ?? '';
  const environment = config.NEXT_PUBLIC_SENTRY_ENVIRONMENT;
  if (!/^G-[A-Z0-9]+$/.test(gaId)) {
    throw new Error('NEXT_PUBLIC_GOOGLE_ANALYTICS_ID must be a valid GA4 measurement ID.');
  }
  if (gtmId && !/^GTM-[A-Z0-9]+$/.test(gtmId)) {
    throw new Error('NEXT_PUBLIC_GTM_ID must be a valid GTM container ID when configured.');
  }
  if (environment === 'production' && gaId !== PRODUCTION_MEASUREMENT_ID) {
    throw new Error('Production analytics destination differs from the approved koin_web stream.');
  }
  if (!['production', 'stage'].includes(environment)) {
    throw new Error('Analytics deployment environment must be production or stage.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = Object.fromEntries(
    readFileSync(process.argv[2] ?? '.env', 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.includes('=') && !line.startsWith('#'))
      .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
  );
  validateAnalyticsConfig(config);
  console.log('Analytics destination configuration validated.');
}
