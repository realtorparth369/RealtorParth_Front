import homeHtml from '../../readable-layer/html/index.html?raw';
import aboutHtml from '../../readable-layer/html/about/index.html?raw';
import faqHtml from '../../readable-layer/html/faq/index.html?raw';
import listingsHtml from '../../readable-layer/html/listings/index.html?raw';
import blogHtml from '../../readable-layer/html/blog/index.html?raw';
import contactHtml from '../../readable-layer/html/contact/index.html?raw';
import valuationHtml from '../../readable-layer/html/valuation/index.html?raw';
import guidesHtml from '../../readable-layer/html/resources/guides/index.html?raw';
import calculatorsHtml from '../../readable-layer/html/resources/calculators/index.html?raw';
import quizHtml from '../../readable-layer/html/resources/community-quiz/index.html?raw';
import calgaryHtml from '../../readable-layer/html/first-time-home-buyer-calgary/index.html?raw';
import airdrieHtml from '../../readable-layer/html/first-time-home-buyer-airdrie/index.html?raw';
import gstHtml from '../../readable-layer/html/gst-on-new-homes-alberta/index.html?raw';
import freeholdHtml from '../../readable-layer/html/freehold-vs-condo-townhome-calgary/index.html?raw';
import newBuildHtml from '../../readable-layer/html/buying-a-new-build-in-calgary/index.html?raw';
import gstBlogHtml from '../../readable-layer/html/blog/gst-new-homes-alberta-notes/index.html?raw';
import firstTimeBlogHtml from '../../readable-layer/html/blog/first-time-buying-airdrie-calgary/index.html?raw';
import freeholdBlogHtml from '../../readable-layer/html/blog/freehold-condo-townhomes-calgary-airdrie/index.html?raw';
import closingCostsHtml from '../../readable-layer/html/closing-costs-fhsa-hbp-alberta/index.html?raw';
import forecastHtml from '../../readable-layer/html/airdrie-calgary-housing-market-forecast-2027/index.html?raw';

export const PACK_PATHS = [
  '/',
  '/about',
  '/faq',
  '/listings',
  '/blog',
  '/contact',
  '/valuation',
  '/resources/guides',
  '/resources/calculators',
  '/resources/community-quiz',
  '/first-time-home-buyer-calgary',
  '/first-time-home-buyer-airdrie',
  '/gst-on-new-homes-alberta',
  '/freehold-vs-condo-townhome-calgary',
  '/buying-a-new-build-in-calgary',
  '/blog/gst-new-homes-alberta-notes',
  '/blog/first-time-buying-airdrie-calgary',
  '/blog/freehold-condo-townhomes-calgary-airdrie',
  '/closing-costs-fhsa-hbp-alberta',
  '/airdrie-calgary-housing-market-forecast-2027',
] as const;

export type PackPath = (typeof PACK_PATHS)[number];

export const PACK_HTML: Record<PackPath, string> = {
  '/': homeHtml,
  '/about': aboutHtml,
  '/faq': faqHtml,
  '/listings': listingsHtml,
  '/blog': blogHtml,
  '/contact': contactHtml,
  '/valuation': valuationHtml,
  '/resources/guides': guidesHtml,
  '/resources/calculators': calculatorsHtml,
  '/resources/community-quiz': quizHtml,
  '/first-time-home-buyer-calgary': calgaryHtml,
  '/first-time-home-buyer-airdrie': airdrieHtml,
  '/gst-on-new-homes-alberta': gstHtml,
  '/freehold-vs-condo-townhome-calgary': freeholdHtml,
  '/buying-a-new-build-in-calgary': newBuildHtml,
  '/blog/gst-new-homes-alberta-notes': gstBlogHtml,
  '/blog/first-time-buying-airdrie-calgary': firstTimeBlogHtml,
  '/blog/freehold-condo-townhomes-calgary-airdrie': freeholdBlogHtml,
  '/closing-costs-fhsa-hbp-alberta': closingCostsHtml,
  '/airdrie-calgary-housing-market-forecast-2027': forecastHtml,
};

export function isPackPath(pathname: string): pathname is PackPath {
  const normalized = pathname !== '/' ? pathname.replace(/\/$/, '') : '/';
  return (PACK_PATHS as readonly string[]).includes(normalized);
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export interface ParsedPackPage {
  title: string;
  description: string;
  canonical: string;
  schemas: Record<string, unknown>[];
  headerHtml: string;
  mainHtml: string;
  footerHtml: string;
}

export function parsePackHtml(html: string): ParsedPackPage {
  const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '');
  const description = decodeHtml(
    html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim() ?? ''
  );
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/i)?.[1]?.trim() ?? '';
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(
    (match) => JSON.parse(match[1]) as Record<string, unknown>
  );
  const headerHtml = html.match(/<header\b[\s\S]*?<\/header>/i)?.[0] ?? '';
  let mainHtml = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? '';
  const footerHtml = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] ?? '';

  mainHtml = mainHtml
    .replace(/<section class="calc">[\s\S]*?<\/section>/i, '')
    .replace(/<section class="calc-card" id="mortgage-calculator">[\s\S]*?<\/section>/i, '')
    .replace(/<script>[\s\S]*?<\/script>/gi, '');

  return { title, description, canonical, schemas, headerHtml, mainHtml, footerHtml };
}
