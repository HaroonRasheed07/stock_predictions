import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL, SITE_NAME } from '@/lib/seo';
import { WebPageJsonLd } from '@/components/seo/StructuredData';

export const metadata: Metadata = {
  title: { absolute: `Privacy Policy | ${SITE_NAME}` },
  description: 'Learn how StockVantex collects, uses, protects and shares information, including cookies, analytics, financial research tools and advertising technologies.',
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: {
    images: ['/icon-512.png'],
    title: `Privacy Policy | ${SITE_NAME}`,
    description: 'Learn how StockVantex collects, uses, protects and shares information, including cookies, analytics, financial research tools and advertising technologies.',
    url: `${SITE_URL}/privacy`,
    siteName: SITE_NAME,
    type: 'website',
  },
};

const sections = [
  ['1', 'Introduction and scope', 'introduction'],
  ['2', 'Information we collect', 'information'],
  ['3', 'Information you voluntarily provide', 'voluntary'],
  ['4', 'Automatically collected information', 'automatic'],
  ['5', 'IP address, device data and location', 'ip-location'],
  ['6', 'Cookies and local storage', 'cookies'],
  ['7', 'Analytics and performance', 'analytics'],
  ['8', 'Google Analytics', 'google-analytics'],
  ['9', 'Advertising technologies', 'advertising'],
  ['10', 'Consent and privacy choices', 'consent'],
  ['11', 'Financial tools and AI processing', 'financial-ai'],
  ['12', 'Market data and external providers', 'market-data'],
  ['13', 'News and sentiment providers', 'news'],
  ['14', 'Third-party links and sharing', 'third-party'],
  ['15', 'Data retention and deletion', 'retention'],
  ['16', 'Security', 'security'],
  ['17', 'International transfers', 'transfers'],
  ['18', 'Children’s privacy', 'children'],
  ['19', 'GDPR, UK GDPR and European rights', 'gdpr'],
  ['20', 'California privacy rights', 'ccpa'],
  ['21', 'Other privacy rights', 'other-rights'],
  ['22', 'Changes to this policy', 'changes'],
  ['23', 'Contact', 'contact'],
] as const;

export default function PrivacyPage() {
  return (
    <>
      <WebPageJsonLd
        name="Privacy Policy"
        url={`${SITE_URL}/privacy`}
        description="How StockVantex collects, uses, protects and shares information."
      />
      <div className="min-h-screen">
        <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
          <header className="mb-8 border-b border-border/60 pb-6">
            <p className="mb-2 text-sm font-medium text-primary">Legal information</p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Privacy Policy</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Last updated: December 8, 2026
            </p>
          </header>

          <nav aria-label="Table of contents" className="mb-10 rounded-xl border border-border/60 bg-card/40 p-5">
            <h2 className="mb-3 text-base font-semibold">On this page</h2>
            <ol className="grid gap-2 sm:grid-cols-2">
              {sections.map(([number, title, id]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-sm text-muted-foreground hover:text-primary hover:underline">
                    {number}. {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-10 text-sm text-muted-foreground leading-7">
            <section id="introduction" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">1. Introduction and scope</h2>
              <p>
                {SITE_NAME} is a stock research platform operated by individual developer and operator Haroon Rasheed
                at <a className="text-primary hover:underline" href={SITE_URL}>{SITE_URL}</a>. The platform combines
                market data, technical indicators, news sentiment, automated forecasts and risk analysis for financial
                education and research.
              </p>
              <p className="mt-3">
                This policy describes what information may be processed when you visit or use StockVantex, how it is
                used, and the choices available to you. It applies to the StockVantex website and the browser
                experiences described here. It does not replace the privacy policies of third-party providers or
                publishers linked from the site.
              </p>
            </section>

            <section id="information" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">2. Information we collect</h2>
              <p>
                StockVantex does not require an account to browse or use its research tools. We do not maintain a
                customer account database, profile database or login system, and we do not knowingly collect payment
                details or portfolio transactions.
              </p>
              <p className="mt-3">
                Information processed by or for StockVantex may include: email correspondence you choose to send;
                technical request details recorded by hosting infrastructure; aggregated analytics information;
                browser preference and watchlist values stored on your device; and consent choices stored on your
                device.
              </p>
            </section>

            <section id="voluntary" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">3. Information you voluntarily provide</h2>
              <p>
                There is no contact form or in-site registration form. If you email{' '}
                <a className="text-primary hover:underline" href="mailto:haroon@stockvantex.com">haroon@stockvantex.com</a>,
                we receive the email address and content you choose to send, such as your message, attachments and
                metadata from the email service. We use correspondence to respond, address a reported issue or
                maintain ordinary support records. We do not add you to a mailing list because no mailing list is
                operated.
              </p>
            </section>

            <section id="automatic" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">4. Automatically collected information</h2>
              <p>
                Hosting and network providers generally receive technical information sent with an HTTP request,
                including an IP address, timestamp, requested route, browser and device information, referrer
                information, and other request or diagnostic details. The backend also maintains operational logs
                for API requests and may generate server-side diagnostic records.
              </p>
              <p className="mt-3">
                If analytics consent is effective, Google Analytics and Vercel Analytics may process usage events,
                page paths, approximate connection information, device or browser characteristics and performance
                measurements. Google Analytics is configured to avoid sending named financial holdings or portfolio
                contents from the application&apos;s code.
              </p>
            </section>

            <section id="ip-location" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">5. IP address, device data and location</h2>
              <p>
                IP addresses and associated technical data may be visible to Vercel for the frontend and Render for
                the backend, and to relevant data providers in the course of serving requests. These providers use
                such information for delivery, security, troubleshooting and abuse prevention under their own
                policies.
              </p>
              <p className="mt-3">
                StockVantex reads Vercel&apos;s <code className="text-foreground">x-vercel-ip-country</code> header
                only to select an analytics consent tier. It is processed by StockVantex infrastructure, is cached
                in the browser for up to 30 days, and is not sent to a separate third-party geolocation service.
                If the country is unavailable, the app fails closed and requires a prior choice before optional
                analytics load.
              </p>
            </section>

            <section id="cookies" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">6. Cookies and local storage</h2>
              <p>
                A necessary cookie named <code className="text-foreground">sidebar:state</code> records whether the
                navigation sidebar is open and expires after seven days. Its purpose is interface usability.
              </p>
              <p className="mt-3">
                Local storage is used for:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-6">
                <li><code className="text-foreground">market-watchlist-storage</code>: the watchlist; device-only.</li>
                <li><code className="text-foreground">stock-store</code>: the last selected stock; device-only.</li>
                <li><code className="text-foreground">crypto-store</code>: the selected crypto view; device-only.</li>
                <li><code className="text-foreground">insightforge-theme</code>: light or dark theme; device-only.</li>
                <li><code className="text-foreground">sv-analytics-consent</code>: analytics consent choice; device-only.</li>
                <li><code className="text-foreground">sv-analytics-region</code>: coarse consent tier and cache timestamp; device-only.</li>
              </ul>
              <p className="mt-3">
                When optional analytics is enabled, Google Analytics may set _ga and _ga_* cookies according to the
                visitor&apos;s browser and Google&apos;s configuration. Vercel may use its own delivery or performance
                identifiers. Specific third-party cookies may change when providers update their services.
              </p>
            </section>

            <section id="analytics" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">7. Analytics and performance</h2>
              <p>
                Vercel Analytics and Vercel Speed Insights measure aggregate traffic and page performance, such as
                page views and slow resource experiences. They are loaded only when the app&apos;s analytics
                preference is effective. In regions requiring prior consent, this remains unloaded until consent is
                granted. Elsewhere, the app permits analytics by default under the current implementation, with an
                accessible opt-out. A Global Privacy Control signal sets analytics off.
              </p>
              <p className="mt-3">
                Vercel and Google process data under their own terms and privacy policies. StockVantex does not use
                analytics to determine investment recommendations or create user advertising profiles.
              </p>
            </section>

            <section id="google-analytics" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">8. Google Analytics</h2>
              <p>
                Google Analytics 4 uses measurement ID <code className="text-foreground">G-87F1WZ9KPF</code>, unless
                deployment configuration supplies another public measurement ID. It measures aggregate page views
                and standard interaction data. Google&apos;s advertising features are not enabled in StockVantex
                configuration for this integration.
              </p>
              <p className="mt-3">
                In strict consent regions, GA4 is not requested until you choose <strong>Accept all</strong> or
                <strong> Enable analytics</strong>. Rejecting, disabling or using GPC disables the tag and attempts
                to remove existing GA cookies. On re-enabling, the page reloads so the tag starts once with a clean
                configuration.
              </p>
            </section>

            <section id="advertising" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">9. Advertising technologies</h2>
              <p>
                StockVantex currently does not display Google AdSense ad units. A Google AdSense publisher
                verification script may load only when optional analytics/advertising verification is enabled. This
                script is not a display-ad placement and does not enable ad units on the site.
              </p>
              <p className="mt-3">
                Google and, when Google advertising is added or activated, third-party vendors may use cookies or
                other identifiers to serve and measure ads. Personalized advertising depends on eligibility and
                consent. Non-personalized advertising may still involve cookies or other data processing, depending
                on the Google and CMP configuration.
              </p>
              <p className="mt-3">
                If ad serving is activated in the future, advertising preferences, partner disclosures and
                Google-certified consent requirements for the EEA, UK and Switzerland will be implemented and this
                policy will be updated before those technologies load. No banner or local-only custom choice should
                be treated as evidence that a certified CMP requirement has been satisfied.
              </p>
              <p className="mt-3">
                Google&apos;s advertising technologies and controls are described at{' '}
                <a className="text-primary hover:underline" href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                  policies.google.com/technologies/ads
                </a>,{' '}
                <a className="text-primary hover:underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                  policies.google.com/privacy
                </a>, and{' '}
                <a className="text-primary hover:underline" href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
                  Google Ads Settings
                </a>. AdSense publishers are also governed by{' '}
                <a className="text-primary hover:underline" href="https://support.google.com/adsense/" target="_blank" rel="noopener noreferrer">
                  Google AdSense Help
                </a>.
              </p>
            </section>

            <section id="consent" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">10. Consent and privacy choices</h2>
              <p>
                The footer&apos;s <strong>Privacy Settings</strong> control lets you enable or disable optional
                analytics and publisher verification at any time. The choice is stored in local storage on this
                browser and may be withdrawn or changed without preventing access to stock research tools.
              </p>
              <p className="mt-3">
                In strict consent regions, the first banner provides <strong>Reject optional</strong>,{' '}
                <strong>Manage preferences</strong>, and <strong>Accept all</strong>. Merely visiting or
                continuing to browse does not grant consent. In regions where the current legal tier permits
                default analytics, a banner is not shown until a choice is needed and users can opt out through
                Privacy Settings.
              </p>
              <p className="mt-3">
                You may also clear the stored site data in your browser. Clearing consent data causes the choice
                to be requested again where consent is required.
              </p>
            </section>

            <section id="financial-ai" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">11. Financial tools and AI processing</h2>
              <p>
                StockVantex provides technical indicators, sentiment analysis, risk measures and automated
                forecasts. Watchlist symbols and selected stocks are processed as research requests. They are not
                linked to a named account because StockVantex has no account system.
              </p>
              <p className="mt-3">
                Forecasts and sentiment outputs are generated by the backend&apos;s models and market-data logic.
                Outputs are computational estimates, not personalized investment recommendations. You can use or
                decline optional analytics independently of these tools.
              </p>
            </section>

            <section id="market-data" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">12. Market data and external providers</h2>
              <p>
                Market price, OHLCV history and quote data may be obtained through the StockVantex backend using
                Yahoo Query/yahooquery, a yfinance fallback path, and public or configured market-data providers
                such as Finnhub. Yahoo is used directly for some homepage index data. Provider availability can
                vary.
              </p>
              <p className="mt-3">
                Requests typically contain a market symbol and technical query parameters. The backend may cache
                market responses to improve reliability and limit provider calls. It does not submit your
                watchlist or account identity to a market provider as personal profile data.
              </p>
            </section>

            <section id="news" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">13. News and sentiment providers</h2>
              <p>
                News and article sentiment may come from Google News, Yahoo Finance, GDELT, Marketaux, NewsData.io,
                Currents, Alpha Vantage, RSS feeds and SEC EDGAR, depending on provider availability and backend
                configuration. Provider requests can include a company name or ticker. Article headlines and
                summaries are presented with links to original publishers.
              </p>
              <p className="mt-3">
                These services process requests under their own privacy policies and terms. StockVantex does not
                control third-party collection, retention or use of provider-side request data.
              </p>
            </section>

            <section id="third-party" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">14. Third-party links and sharing</h2>
              <p>
                We share only the information described in this policy or necessary to operate the service. This
                includes limited disclosure to hosting and infrastructure providers, analytics providers with
                effective consent, market and news providers, and email/social services you choose to contact.
                StockVantex does not sell personal information or rent it to advertisers.
              </p>
              <p className="mt-3">
                News headlines, learn references and social links open or lead to external websites. Their privacy
                practices are governed by those websites, not this policy.
              </p>
            </section>

            <section id="retention" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">15. Data retention and deletion</h2>
              <p>
                Local watchlists and preferences remain in browser storage until you remove them or clear site data.
                Consent and region cache entries remain until changed, cleared or expired as described above.
              </p>
              <p className="mt-3">
                Email correspondence is retained only for as long as reasonably necessary to respond and maintain
                ordinary records. Server, provider and cache retention periods are governed by each service&apos;s
                configuration and terms. Deletion requests should identify the relevant email or technical detail
                so we can locate and act on the data.
              </p>
            </section>

            <section id="security" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">16. Security</h2>
              <p>
                StockVantex uses HTTPS for browser connections and relies on hosting-provider controls for deployed
                services. No internet transmission or storage system is completely secure, and we cannot guarantee
                absolute security. Users should avoid sending sensitive information through email or through
                watchlist symbols and public research fields.
              </p>
            </section>

            <section id="transfers" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">17. International transfers</h2>
              <p>
                Hosting and provider infrastructure may process data outside the country from which you access the
                site. Applicable transfer protections, contractual terms and provider policies are determined by
                the provider and the destination jurisdiction.
              </p>
            </section>

            <section id="children" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">18. Children’s privacy</h2>
              <p>
                StockVantex is a general-audience financial research and education website, not a service directed
                to children. We do not knowingly collect personal information from children. If you believe a child
                provided personal information directly to us, contact us so we can review and, where appropriate,
                remove it.
              </p>
            </section>

            <section id="gdpr" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">19. GDPR, UK GDPR and European rights</h2>
              <p>
                Where applicable law gives you rights, you may request access, correction or deletion of personal
                data; restriction or objection to processing; and data portability. You may also withdraw consent
                for optional analytics at any time using Privacy Settings. Withdrawal applies prospectively and
                does not affect earlier lawful processing.
              </p>
              <p className="mt-3">
                Processing purposes include serving the website and backend, security and troubleshooting,
                analytics with effective consent or other applicable legal permission, and responding to requests.
                If you are in the EEA or UK, you may have the right to lodge a complaint with your national or
                regional supervisory authority.
              </p>
            </section>

            <section id="ccpa" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">20. California privacy rights</h2>
              <p>
                California residents may have rights to know, delete or correct certain personal information and to
                receive information about disclosures, where applicable. StockVantex does not use a customer account
                database and has not knowingly sold or shared personal information for cross-context behavioral
                advertising. Analytics and advertising behavior could change before activation or provider
                configuration changes, at which point this section and the advertising disclosures will be updated.
              </p>
            </section>

            <section id="other-rights" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">21. Other privacy rights</h2>
              <p>
                Depending on your jurisdiction, you may have similar rights to access, correct, delete or restrict
                data, object to processing, withdraw consent or complain to a regulator. To exercise an applicable
                right, contact us with sufficient detail to identify the request and verify the relevant information.
                We may need to reject or limit a request where law permits, such as for requests unrelated to
                personal data we hold or where identity verification is required.
              </p>
            </section>

            <section id="changes" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">22. Changes to this policy</h2>
              <p>
                We may update this policy when the site&apos;s practices or applicable requirements change. The
                revised date will appear at the top of this page. Material changes should be evaluated here before
                you continue relying on the prior description. No update will add a data practice retroactively
                unless required or permitted by law.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24">
              <h2 className="mb-3 text-xl font-semibold text-foreground">23. Contact</h2>
              <p>
                Privacy questions, deletion requests or correction requests can be sent to{' '}
                <a className="text-primary hover:underline" href="mailto:haroon@stockvantex.com">haroon@stockvantex.com</a>{' '}
                or submitted through the <Link className="text-primary hover:underline" href="/contact">contact page</Link>.
              </p>
              <p className="mt-3">
                Related documents: <Link className="text-primary hover:underline" href="/terms">Terms and Conditions</Link>{' '}
                and <Link className="text-primary hover:underline" href="/disclaimer">Financial Disclaimer</Link>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
