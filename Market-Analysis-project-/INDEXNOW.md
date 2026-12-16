# IndexNow deployment integration

The public verification file is `public/33c5b2edf0e84284a34e966d4a5eda3f.txt`. It is served by Next.js at `https://stockvantex.com/33c5b2edf0e84284a34e966d4a5eda3f.txt`. The IndexNow client is in `src/lib/indexnow.ts` and is marked server-only.

The repository-level GitHub Actions workflow runs only for a successful Vercel production deployment reported through GitHub's deployment-status event. It compares that deployed revision with the preceding successful production deployment, identifies changed Learn entries individually from the article registry, and maps changed route page/layout sources to their sitemap-listed URLs. Article publication is represented by adding an entry to `src/lib/learn-articles.ts`; updates are detected from that article's content and metadata rather than from changes to the shared registry file as a whole. A change to `updatedAt` alone is not treated as a content update. Changes to shared Learn/stock route components are treated as changes to all sitemap-listed pages using that template.

Before submitting a live URL, the workflow requires it to appear in the production sitemap. The server-side client then checks for HTTP 200, HTML content, a self-referencing canonical, and no `noindex` directive. Removed article URLs are submitted only when the production route returns HTTP 404 or 410; redirects are excluded. API response codes are logged, and a rejected batch fails the workflow. A successful IndexNow response means the URL was accepted for processing, not that it has been indexed.

Eligible routes are the current sitemap's core pages, allowlisted stock research pages, and published Learn articles. Stock pages are submitted only when their route source changes; market subroutes absent from the sitemap, noindex routes, the Learn cover-image endpoint, and redirects are not eligible. Live market-data refreshes alone do not trigger submissions.

No separate initial sitemap submission is needed for this integration. Existing sitemap discovery remains in place; only changes detected at production deployment are submitted. No Vercel environment variable, dashboard change, database, or separate API integration is added. The existing Vercel-to-GitHub integration must report successful production deployments to GitHub for the post-deployment workflow event to run.

Run the local tests with `npm run indexnow:checks`. These tests use mocked responses and never submit URLs to IndexNow.
