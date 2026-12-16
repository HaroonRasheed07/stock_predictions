import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareArticleRegistries, parseArticleRegistry } from './indexnow-article-changes.mjs';
import { submitIndexNow, submitRemovedIndexNowUrls } from '../src/lib/indexnow.ts';

const ORIGIN = 'https://stockvantex.com';
const ARTICLE_REGISTRY = 'src/lib/learn-articles.ts';
const APP_ROOT = process.cwd();
const REPO_ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const REPO_PREFIX = path.relative(REPO_ROOT, APP_ROOT).replace(/\\/g, '/');

function git(args) {
  return execFileSync('git', args, { cwd: APP_ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }).trimEnd();
}

function repoPath(relativePath) {
  return [REPO_PREFIX, relativePath].filter(Boolean).join('/');
}

function sourceAt(commit, relativePath) {
  const object = `${commit}:${repoPath(relativePath)}`;
  try {
    git(['cat-file', '-e', object]);
  } catch {
    const trackedPath = git(['ls-tree', '-r', '--name-only', commit, '--', repoPath(relativePath)]);
    if (!trackedPath) return null;
    throw new Error(`Could not read ${relativePath} at ${commit}.`);
  }
  return git(['show', object]);
}

function parseChangedPaths(baseSha, currentSha) {
  const output = git(['diff', '--name-status', '--find-renames', baseSha, currentSha, '--']);
  return output.split(/\r?\n/).filter(Boolean).flatMap((line) => {
    const [, ...paths] = line.split('\t');
    return paths.map((changedPath) => {
      const prefix = REPO_PREFIX ? `${REPO_PREFIX}/` : '';
      return prefix && changedPath.startsWith(prefix) ? changedPath.slice(prefix.length) : changedPath;
    });
  });
}

function articleUrl(slug) {
  return `${ORIGIN}/learn/${slug}`;
}

function urlsFromChangedPages(paths, sitemapUrls) {
  const changed = new Set();
  const sitemapPaths = [...sitemapUrls].map((url) => new URL(url).pathname);

  for (const changedPath of paths) {
    if (changedPath.startsWith('src/components/home/')) {
      if (sitemapUrls.has(ORIGIN)) changed.add(ORIGIN);
      continue;
    }
    if (changedPath.startsWith('src/components/learn/')) {
      for (const url of sitemapUrls) {
        if (new URL(url).pathname.startsWith('/learn/')) changed.add(url);
      }
      continue;
    }
    if (changedPath.startsWith('src/app/learn/[slug]/') && !changedPath.startsWith('src/app/learn/[slug]/cover/')) {
      for (const url of sitemapUrls) {
        if (new URL(url).pathname.startsWith('/learn/')) changed.add(url);
      }
      continue;
    }
    if (changedPath.startsWith('src/app/stocks/[symbol]/')) {
      for (const url of sitemapUrls) {
        if (new URL(url).pathname.startsWith('/stocks/')) changed.add(url);
      }
      continue;
    }

    const match = /^src\/app\/(.+?)\/(?:page|layout)\.tsx$/.exec(changedPath);
    const isHomePage = changedPath === 'src/app/page.tsx';
    if (!match && !isHomePage) continue;

    const routeSegments = isHomePage ? [] : match[1].split('/');
    if (routeSegments.includes('[slug]') && routeSegments[0] === 'learn') {
      for (const url of sitemapUrls) {
        if (new URL(url).pathname.startsWith('/learn/')) changed.add(url);
      }
      continue;
    }
    if (routeSegments.includes('[symbol]') && routeSegments[0] === 'stocks') {
      for (const url of sitemapUrls) {
        if (new URL(url).pathname.startsWith('/stocks/')) changed.add(url);
      }
      continue;
    }
    if (routeSegments.some((segment) => segment.startsWith('['))) continue;

    const route = routeSegments.length === 0 ? '/' : `/${routeSegments.join('/')}`;
    const canonical = route === '/' ? ORIGIN : `${ORIGIN}${route}`;
    if (sitemapUrls.has(canonical) && sitemapPaths.includes(route)) changed.add(canonical);
  }

  return [...changed];
}

function parseSitemap(xml) {
  return new Set(
    [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)]
      .map((match) => match[1].trim().replace(/&amp;/g, '&'))
      .filter((url) => {
        try {
          const parsed = new URL(url);
          return parsed.origin === ORIGIN && parsed.search === '' && parsed.hash === '';
        } catch {
          return false;
        }
      }),
  );
}

async function fetchProductionSitemap() {
  let lastError;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const response = await fetch(`${ORIGIN}/sitemap.xml`, {
        signal: AbortSignal.timeout(10_000),
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`Sitemap returned HTTP ${response.status}.`);
      return parseSitemap(await response.text());
    } catch (error) {
      lastError = error;
      if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 5_000));
    }
  }
  throw new Error('Could not load the deployed production sitemap; no URLs were submitted.', { cause: lastError });
}

async function getPreviousSuccessfulDeployment(event) {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  const currentDeployment = event.deployment;
  if (!token || !repository || !currentDeployment?.id) return null;

  const environment = encodeURIComponent(currentDeployment.environment);
  const response = await fetch(
    `https://api.github.com/repos/${repository}/deployments?environment=${environment}&per_page=100`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) throw new Error(`Could not read GitHub deployment history (HTTP ${response.status}).`);

  const deployments = await response.json();
  const currentIndex = deployments.findIndex((deployment) => deployment.id === currentDeployment.id);
  const earlierDeployments = currentIndex >= 0
    ? deployments.slice(currentIndex + 1)
    : deployments.filter((deployment) => Date.parse(deployment.created_at) < Date.parse(currentDeployment.created_at));

  for (const deployment of earlierDeployments) {
    if (deployment.sha === currentDeployment.sha) continue;
    const statusesResponse = await fetch(
      `https://api.github.com/repos/${repository}/deployments/${deployment.id}/statuses?per_page=20`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!statusesResponse.ok) {
      throw new Error(`Could not read deployment ${deployment.id} status (HTTP ${statusesResponse.status}).`);
    }
    const statuses = await statusesResponse.json();
    if (statuses.some((status) => status.state === 'success')) return deployment.sha;
  }

  return null;
}

async function main() {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath) throw new Error('GITHUB_EVENT_PATH is required.');
  const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  if (event.deployment_status?.state !== 'success') {
    console.info('[IndexNow] Deployment did not succeed; nothing to submit.');
    return;
  }

  const currentSha = event.deployment?.sha;
  if (typeof currentSha !== 'string' || !/^[0-9a-f]{40}$/i.test(currentSha)) {
    throw new Error('Deployment event does not contain a valid commit SHA.');
  }

  const previousDeploymentSha = await getPreviousSuccessfulDeployment(event);
  const baseSha = previousDeploymentSha ?? git(['rev-parse', `${currentSha}^`]);
  console.info(`[IndexNow] Comparing production deployment ${baseSha} → ${currentSha}.`);

  const changedPaths = parseChangedPaths(baseSha, currentSha);
  const previousSource = sourceAt(baseSha, ARTICLE_REGISTRY);
  const currentSource = sourceAt(currentSha, ARTICLE_REGISTRY);
  const previousArticles = previousSource ? parseArticleRegistry(previousSource) : new Map();
  const currentArticles = currentSource ? parseArticleRegistry(currentSource) : new Map();
  const articleChanges = compareArticleRegistries(previousArticles, currentArticles);
  const sitemapUrls = await fetchProductionSitemap();

  const publishedSlugs = [...articleChanges.added, ...articleChanges.changed];
  const articleUrls = publishedSlugs
    .map(articleUrl)
    .filter((url) => sitemapUrls.has(url));
  const listingChanged =
    articleChanges.added.length > 0 ||
    articleChanges.removed.length > 0 ||
    articleChanges.changed.some((slug) => {
      const before = previousArticles.get(slug);
      const after = currentArticles.get(slug);
      return before?.title !== after?.title || before?.description !== after?.description;
    });
  const listingUrl = listingChanged && sitemapUrls.has(`${ORIGIN}/learn`) ? [`${ORIGIN}/learn`] : [];
  const pageUrls = urlsFromChangedPages(changedPaths, sitemapUrls);
  const candidates = [...new Set([...articleUrls, ...listingUrl, ...pageUrls])];

  console.info(
    `[IndexNow] Article changes: ${articleChanges.added.length} new, ${articleChanges.changed.length} updated, ${articleChanges.removed.length} removed.`,
  );
  console.info(`[IndexNow] ${candidates.length} currently listed page(s) require eligibility checks.`);

  if (candidates.length > 0) {
    const result = await submitIndexNow(candidates);
    if (result.urlCount === 0) {
      console.info('[IndexNow] All published-page candidates were excluded by sitemap or page eligibility checks.');
    } else {
      console.info(`[IndexNow] Published-page API acceptance: ${result.accepted}; batches: ${JSON.stringify(result.batches)}.`);
      if (!result.accepted) throw new Error('One or more published-page IndexNow batches were rejected.');
    }
  }

  const removedUrls = articleChanges.removed
    .map(articleUrl)
    .filter((url) => !sitemapUrls.has(url));
  if (removedUrls.length > 0) {
    const result = await submitRemovedIndexNowUrls(removedUrls);
    if (result.urlCount === 0) {
      console.info('[IndexNow] No removed-page candidates returned HTTP 404 or 410.');
    } else {
      console.info(`[IndexNow] Removed-page API acceptance: ${result.accepted}; batches: ${JSON.stringify(result.batches)}.`);
      if (!result.accepted) throw new Error('One or more removed-page IndexNow batches were rejected.');
    }
  }

  if (candidates.length === 0 && removedUrls.length === 0) {
    console.info('[IndexNow] No changed eligible URLs; nothing submitted.');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error('[IndexNow] Deployment processing failed safely.', error);
    process.exitCode = 1;
  });
}
