import 'server-only';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const INDEXNOW_HOST = 'stockvantex.com';
const INDEXNOW_KEY = '33c5b2edf0e84284a34e966d4a5eda3f';
const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;
const SITEMAP_URL = `https://${INDEXNOW_HOST}/sitemap.xml`;
const BATCH_SIZE = 1000;
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT_MS = 10_000;

export interface IndexNowBatchResult {
  status: number | null;
  success: boolean;
  attempts: number;
}

export interface IndexNowSubmissionResult {
  urlCount: number;
  batches: IndexNowBatchResult[];
  accepted: boolean;
}

interface IndexNowSubmissionOptions {
  fetchImpl?: typeof fetch;
  batchSize?: number;
  maxRetries?: number;
  timeoutMs?: number;
  delay?: (milliseconds: number) => Promise<void>;
}

function logExcluded(url: string, reason: string): void {
  console.info(`[IndexNow] Excluded ${url}: ${reason}.`);
}

function validateTimeout(timeoutMs: number): void {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120_000) {
    throw new RangeError('IndexNow request timeout must be an integer between 1 and 120,000 milliseconds.');
  }
}

export function normalizeIndexNowUrls(urls: readonly string[]): string[] {
  if (!Array.isArray(urls)) {
    throw new TypeError('IndexNow URLs must be provided as an array.');
  }

  const unique = new Set<string>();
  for (const value of urls) {
    if (typeof value !== 'string' || value.trim() !== value || value.length === 0) {
      throw new TypeError('Each IndexNow URL must be a non-empty, trimmed string.');
    }

    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new TypeError(`Invalid IndexNow URL: ${value}`);
    }

    if (
      url.protocol !== 'https:' ||
      url.hostname !== INDEXNOW_HOST ||
      url.port !== '' ||
      url.username !== '' ||
      url.password !== '' ||
      url.search !== '' ||
      url.hash !== ''
    ) {
      throw new TypeError(`IndexNow only accepts canonical https://${INDEXNOW_HOST} URLs: ${value}`);
    }

    const pathname = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '');
    unique.add(`https://${INDEXNOW_HOST}${pathname}`);
  }

  return [...unique];
}

function readAttributes(tag: string): Map<string, string> {
  const attributes = new Map<string, string>();
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match: RegExpExecArray | null;
  const content = tag.replace(/^<[^\s>]+|\/?>$/g, '');

  while ((match = pattern.exec(content)) !== null) {
    const name = match[1].toLowerCase();
    if (name !== 'link' && name !== 'meta') {
      attributes.set(name, match[2] ?? match[3] ?? match[4] ?? '');
    }
  }
  return attributes;
}

function hasNoindex(html: string, xRobotsTag: string | null): boolean {
  if (/\bnoindex\b/i.test(xRobotsTag ?? '')) return true;

  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = readAttributes(match[0]);
    const name = attrs.get('name')?.toLowerCase();
    if (
      name &&
      /^(robots|googlebot|bingbot|msnbot)$/.test(name) &&
      /\bnoindex\b/i.test(attrs.get('content') ?? '')
    ) {
      return true;
    }
  }
  return false;
}

function canonicalFromHtml(html: string, baseUrl: string): string | null {
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = readAttributes(match[0]);
    if (!(attrs.get('rel') ?? '').toLowerCase().split(/\s+/).includes('canonical')) continue;
    const href = attrs.get('href');
    if (!href) return null;
    try {
      return normalizeIndexNowUrls([new URL(href, baseUrl).toString()])[0];
    } catch {
      return null;
    }
  }
  return null;
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  return fetchImpl(url, {
    ...init,
    signal: AbortSignal.timeout(timeoutMs),
  });
}

export async function filterIndexableIndexNowUrls(
  urls: readonly string[],
  options: Pick<IndexNowSubmissionOptions, 'fetchImpl' | 'timeoutMs'> = {},
): Promise<string[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const canonicalUrls = normalizeIndexNowUrls(urls);
  const eligible: string[] = [];
  validateTimeout(timeoutMs);
  const sitemapResponse = await fetchWithTimeout(fetchImpl, SITEMAP_URL, { redirect: 'manual' }, timeoutMs);
  if (sitemapResponse.status !== 200) {
    throw new Error(`IndexNow eligibility check could not load the sitemap (HTTP ${sitemapResponse.status}).`);
  }
  if (!/application\/xml|text\/xml/i.test(sitemapResponse.headers.get('content-type') ?? '')) {
    throw new Error('IndexNow eligibility check received a non-XML sitemap response.');
  }
  const sitemap = new Set<string>();
  const sitemapXml = await sitemapResponse.text();
  for (const match of sitemapXml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)) {
    try {
      const location = match[1].trim().replace(/&amp;/g, '&');
      sitemap.add(normalizeIndexNowUrls([location])[0]);
    } catch {
      continue;
    }
  }
  if (sitemap.size === 0) {
    throw new Error('IndexNow eligibility check found no valid canonical URLs in the sitemap.');
  }

  for (const url of canonicalUrls) {
    if (!sitemap.has(url)) {
      logExcluded(url, 'URL is not listed in the production sitemap');
      continue;
    }
    try {
      const response = await fetchWithTimeout(fetchImpl, url, { redirect: 'manual' }, timeoutMs);
      if (response.status !== 200) {
        logExcluded(url, `page returned HTTP ${response.status}`);
        continue;
      }

      if (!/text\/html/i.test(response.headers.get('content-type') ?? '')) {
        logExcluded(url, 'response is not an HTML page');
        continue;
      }

      const html = await response.text();
      if (hasNoindex(html, response.headers.get('x-robots-tag'))) {
        logExcluded(url, 'page has a noindex directive');
        continue;
      }
      if (canonicalFromHtml(html, url) !== url) {
        logExcluded(url, 'page does not declare this URL as its canonical');
        continue;
      }
      eligible.push(url);
    } catch (error) {
      console.warn(`[IndexNow] Could not verify ${url}; it will not be submitted.`, error);
    }
  }

  return eligible;
}

export async function filterRemovedIndexNowUrls(
  urls: readonly string[],
  options: Pick<IndexNowSubmissionOptions, 'fetchImpl' | 'timeoutMs'> = {},
): Promise<string[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  validateTimeout(timeoutMs);
  const canonicalUrls = normalizeIndexNowUrls(urls);
  const removed: string[] = [];

  for (const url of canonicalUrls) {
    try {
      const response = await fetchWithTimeout(fetchImpl, url, { redirect: 'manual' }, timeoutMs);
      if (response.status === 404 || response.status === 410) {
        removed.push(url);
      } else {
        logExcluded(url, `removed URL returned HTTP ${response.status}, not 404 or 410`);
      }
    } catch (error) {
      console.warn(`[IndexNow] Could not verify removed URL ${url}; it will not be submitted.`, error);
    }
  }

  return removed;
}

function retryDelay(response: Response | null, retryNumber: number): number {
  const retryAfter = response?.headers.get('retry-after');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    const retryAt = Number.isFinite(seconds)
      ? seconds * 1000
      : Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(retryAt) && retryAt > 0) return retryAt;
  }
  return Math.min(250 * 2 ** retryNumber, 5_000);
}

async function submitValidatedUrls(
  urls: readonly string[],
  options: IndexNowSubmissionOptions = {},
): Promise<IndexNowSubmissionResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const batchSize = options.batchSize ?? BATCH_SIZE;
  const maxRetries = options.maxRetries ?? MAX_RETRIES;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const delay = options.delay ?? ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));

  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10_000) {
    throw new RangeError('IndexNow batch size must be an integer between 1 and 10,000.');
  }
  if (!Number.isInteger(maxRetries) || maxRetries < 0 || maxRetries > 5) {
    throw new RangeError('IndexNow retries must be an integer between 0 and 5.');
  }
  validateTimeout(timeoutMs);

  const batches: IndexNowBatchResult[] = [];
  for (let offset = 0; offset < urls.length; offset += batchSize) {
    const urlList = urls.slice(offset, offset + batchSize);
    let response: Response | null = null;
    let success = false;
    let attempts = 0;

    for (let retry = 0; retry <= maxRetries; retry += 1) {
      attempts += 1;
      try {
        response = await fetchWithTimeout(
          fetchImpl,
          INDEXNOW_ENDPOINT,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({
              host: INDEXNOW_HOST,
              key: INDEXNOW_KEY,
              keyLocation: INDEXNOW_KEY_LOCATION,
              urlList,
            }),
          },
          timeoutMs,
        );
        console.info(`[IndexNow] API returned HTTP ${response.status} for batch ${batches.length + 1}.`);

        if (response.status === 200 || response.status === 202) {
          success = true;
          console.info('[IndexNow] Submission accepted for processing; this does not confirm indexing.');
          break;
        }

        if (retry === maxRetries || (response.status !== 429 && response.status < 500)) break;
      } catch (error) {
        response = null;
        if (retry === maxRetries) {
          console.warn('[IndexNow] Submission failed before receiving an API response.', error);
          break;
        }
      }

      const waitMs = retryDelay(response, retry);
      if (waitMs > 10_000) {
        console.warn('[IndexNow] Retry-After exceeds the maximum wait; stopping retries for this batch.');
        break;
      }
      await delay(waitMs);
    }

    batches.push({ status: response?.status ?? null, success, attempts });
  }

  return {
    urlCount: urls.length,
    batches,
    accepted: batches.length > 0 && batches.every((batch) => batch.success),
  };
}

export async function submitIndexNow(
  urls: readonly string[],
  options: IndexNowSubmissionOptions = {},
): Promise<IndexNowSubmissionResult> {
  const eligible = await filterIndexableIndexNowUrls(urls, options);
  return submitValidatedUrls(eligible, options);
}

export async function submitRemovedIndexNowUrls(
  urls: readonly string[],
  options: IndexNowSubmissionOptions = {},
): Promise<IndexNowSubmissionResult> {
  const removed = await filterRemovedIndexNowUrls(urls, options);
  return submitValidatedUrls(removed, options);
}
