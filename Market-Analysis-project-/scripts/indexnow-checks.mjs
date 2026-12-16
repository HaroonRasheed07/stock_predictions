import assert from 'node:assert/strict';
import {
  filterIndexableIndexNowUrls,
  filterRemovedIndexNowUrls,
  normalizeIndexNowUrls,
  submitIndexNow,
  submitRemovedIndexNowUrls,
} from '../src/lib/indexnow.ts';
import { compareArticleRegistries, parseArticleRegistry } from './indexnow-article-changes.mjs';

const ORIGIN = 'https://stockvantex.com';
const KEY = '33c5b2edf0e84284a34e966d4a5eda3f';
const originalFetch = globalThis.fetch;
const logs = { info: console.info, warn: console.warn };
console.info = () => {};
console.warn = () => {};

function response(status, body = '', headers = {}) {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', ...headers },
  });
}

function html(canonical, robots = '') {
  return `<html><head><link rel="canonical" href="${canonical}">${robots ? `<meta name="robots" content="${robots}">` : ''}</head></html>`;
}

function sitemap(urls) {
  return `<urlset>${urls.map((url) => `<url><loc>${url}</loc></url>`).join('')}</urlset>`;
}

try {
  const keyFile = new URL('../public/33c5b2edf0e84284a34e966d4a5eda3f.txt', import.meta.url);
  assert.equal((await (await import('node:fs/promises')).readFile(keyFile, 'utf8')).trim(), KEY);

  assert.deepEqual(
    normalizeIndexNowUrls([`${ORIGIN}/learn/a/`, `${ORIGIN}/learn/a`, ORIGIN]),
    [`${ORIGIN}/learn/a`, ORIGIN],
  );
  assert.throws(() => normalizeIndexNowUrls(['not a URL']), /Invalid IndexNow URL/);
  assert.throws(() => normalizeIndexNowUrls(['https://example.com/article']), /only accepts canonical/);
  assert.throws(() => normalizeIndexNowUrls(['http://stockvantex.com/article']), /only accepts canonical/);
  assert.throws(() => normalizeIndexNowUrls([`${ORIGIN}/article?preview=1`]), /only accepts canonical/);

  const testedUrls = [
    `${ORIGIN}/learn/valid`,
    `${ORIGIN}/learn/noindex`,
    `${ORIGIN}/learn/external-canonical`,
    `${ORIGIN}/learn/unpublished`,
  ];
  const pageFetch = async (url) => {
    if (url === `${ORIGIN}/sitemap.xml`) {
      return response(200, sitemap(testedUrls.slice(0, 3)), { 'content-type': 'application/xml' });
    }
    if (url.endsWith('/valid')) return response(200, html(url));
    if (url.endsWith('/noindex')) return response(200, html(url, 'noindex,follow'));
    if (url.endsWith('/external-canonical')) return response(200, html('https://example.com/article'));
    return response(404);
  };
  assert.deepEqual(
    await filterIndexableIndexNowUrls(testedUrls, { fetchImpl: pageFetch }),
    [`${ORIGIN}/learn/valid`],
  );
  assert.deepEqual(
    await filterIndexableIndexNowUrls([`${ORIGIN}/learn/valid`, `${ORIGIN}/learn/valid`], { fetchImpl: pageFetch }),
    [`${ORIGIN}/learn/valid`],
  );

  const statuses = new Map([
    [`${ORIGIN}/learn/deleted`, 410],
    [`${ORIGIN}/learn/redirected`, 301],
    [`${ORIGIN}/learn/still-live`, 200],
  ]);
  const removedFetch = async (url) => response(statuses.get(url) ?? 404, '', { 'content-type': 'text/html' });
  assert.deepEqual(
    await filterRemovedIndexNowUrls([...statuses.keys()], { fetchImpl: removedFetch }),
    [`${ORIGIN}/learn/deleted`],
  );

  let postCount = 0;
  let submittedBody;
  const successfulFetch = async (url, init) => {
    if (url === `${ORIGIN}/sitemap.xml`) {
      return response(200, sitemap([`${ORIGIN}/learn/a`, `${ORIGIN}/learn/b`]), { 'content-type': 'application/xml' });
    }
    if (init?.method === 'POST') {
      postCount += 1;
      submittedBody = JSON.parse(init.body);
      return response(200, '', { 'content-type': 'application/json' });
    }
    return response(200, html(url));
  };
  const validSubmit = await submitIndexNow(
    [`${ORIGIN}/learn/a`, `${ORIGIN}/learn/a`, `${ORIGIN}/learn/b`],
    { fetchImpl: successfulFetch, batchSize: 1 },
  );
  assert.equal(validSubmit.accepted, true);
  assert.equal(validSubmit.urlCount, 2);
  assert.equal(postCount, 2);
  assert.deepEqual(Object.keys(submittedBody).sort(), ['host', 'key', 'keyLocation', 'urlList']);
  assert.equal(submittedBody.host, 'stockvantex.com');
  assert.equal(submittedBody.key, KEY);
  assert.equal(submittedBody.keyLocation, `${ORIGIN}/${KEY}.txt`);
  assert.equal(validSubmit.batches[0].status, 200);

  for (const status of [400, 403, 422]) {
    let attempts = 0;
    const result = await submitIndexNow([`${ORIGIN}/learn/a`], {
      fetchImpl: async (url, init) => {
        if (url === `${ORIGIN}/sitemap.xml`) {
          return response(200, sitemap([`${ORIGIN}/learn/a`]), { 'content-type': 'application/xml' });
        }
        if (init?.method === 'POST') {
          attempts += 1;
          return response(status);
        }
        return response(200, html(url));
      },
      delay: async () => {},
    });
    assert.equal(result.accepted, false);
    assert.equal(result.batches[0].status, status);
    assert.equal(attempts, 1);
  }

  {
    let attempts = 0;
    const result = await submitIndexNow([`${ORIGIN}/learn/a`], {
      fetchImpl: async (url, init) => {
        if (url === `${ORIGIN}/sitemap.xml`) {
          return response(200, sitemap([`${ORIGIN}/learn/a`]), { 'content-type': 'application/xml' });
        }
        if (init?.method === 'POST') {
          attempts += 1;
          return attempts === 1 ? response(429, '', { 'retry-after': '0' }) : response(202);
        }
        return response(200, html(url));
      },
      delay: async () => {},
    });
    assert.equal(result.accepted, true);
    assert.equal(result.batches[0].status, 202);
    assert.equal(result.batches[0].attempts, 2);
  }

    {
      let attempts = 0;
      const result = await submitIndexNow([`${ORIGIN}/learn/a`], {
        fetchImpl: async (url, init) => {
          if (url === `${ORIGIN}/sitemap.xml`) {
            return response(200, sitemap([`${ORIGIN}/learn/a`]), { 'content-type': 'application/xml' });
          }
          if (init?.method === 'POST') {
            attempts += 1;
            return response(429);
          }
          return response(200, html(url));
        },
        delay: async () => {},
      });
      assert.equal(result.accepted, false);
      assert.equal(result.batches[0].status, 429);
      assert.equal(result.batches[0].attempts, 4);
      assert.equal(attempts, 4);
    }

  {
    let attempts = 0;
    const result = await submitRemovedIndexNowUrls([`${ORIGIN}/learn/deleted`], {
      fetchImpl: async (url, init) => {
        if (init?.method === 'POST') {
          attempts += 1;
          return response(200);
        }
        return response(410);
      },
    });
    assert.equal(result.accepted, true);
    assert.equal(attempts, 1);
  }

  const priorSource = `
    const articles = {
      alpha: { slug: 'alpha', title: 'Alpha', description: 'Old', publishedAt: '2026-01-01', updatedAt: '2026-01-01', content: { intro: 'same' } },
      beta: { slug: 'beta', title: 'Beta', description: 'Beta', publishedAt: '2026-01-02', updatedAt: '2026-01-02', content: { intro: 'beta' } },
      delta: { slug: 'delta', title: 'Delta', description: 'Delta', publishedAt: '2026-01-03', updatedAt: '2026-01-03', content: { intro: 'removed' } },
    };
  `;
  const currentSource = `
    const articles = {
      alpha: { slug: 'alpha', title: 'Alpha', description: 'Old', publishedAt: '2026-01-01', updatedAt: '2026-02-01', content: { intro: 'same' } },
      beta: { slug: 'beta', title: 'Beta', description: 'Beta', publishedAt: '2026-01-02', updatedAt: '2026-01-02', content: { intro: 'updated' } },
      gamma: { slug: 'gamma', title: 'Gamma', description: 'Gamma', publishedAt: '2026-02-01', updatedAt: '2026-02-01', content: { intro: 'new' } },
    };
  `;
  const changes = compareArticleRegistries(parseArticleRegistry(priorSource), parseArticleRegistry(currentSource));
  assert.deepEqual(changes, { added: ['gamma'], changed: ['beta'], removed: ['delta'] });
  assert.equal(KEY.length, 32);

  console.log('IndexNow checks passed.');
} finally {
  globalThis.fetch = originalFetch;
  console.info = logs.info;
  console.warn = logs.warn;
}
