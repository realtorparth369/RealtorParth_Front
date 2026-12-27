import airdrieHomeBuyingFaq from './airdrieHomeBuyingFaq.json';

export interface LocalLandingFaq {
  question: string;
  answer: string;
  bullets?: string[];
  after?: string[];
  links?: LocalLandingLink[];
  fullAnswer?: string;
}

export interface LocalLandingSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LocalLandingLink {
  to: string;
  label: string;
}

export interface LocalLandingPage {
  path: '/airdrie-realtor' | '/calgary-realtor' | '/airdrie-home-buying-faq';
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  breadcrumbs: { name: string; path: string }[];
  sections: LocalLandingSection[];
  faqs: LocalLandingFaq[];
  relatedLinks: LocalLandingLink[];
  sources?: LocalLandingLink[];
}

export const NON_SOLICITATION =
  'This page is general information for people researching a purchase or sale. It is not intended to solicit buyers or sellers who are already under contract with a brokerage.';

export const LOCAL_LANDING_PAGES: Record<LocalLandingPage['path'], LocalLandingPage> = {
  '/airdrie-realtor': {
    path: '/airdrie-realtor',
    title: 'Airdrie Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Airdrie, Alberta. Call (403) 439-1555.',
    eyebrow: 'Airdrie, Alberta',
    h1: 'Airdrie realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps people buy and sell homes in Airdrie, Alberta. CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026. That benchmark is market context, not a price for a specific address. First-time buyers can start with down payment, closing costs, GST basis, and neighbourhood checks, then compare live listings.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
    ],
    sections: [
      {
        heading: 'Who this Airdrie page is for',
        paragraphs: [
          'This page is for buyers and sellers who want a named REALTOR®, a named brokerage, and a written process. Parth Brahmbhatt practices as Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. You can call or text (403) 439-1555 or email hello@realtorparth.ca.',
          'He works with first-time buyers, households moving within Airdrie, and sellers who want a comparative market analysis based on current CREB® MLS® activity rather than an online estimate.',
        ],
      },
      {
        heading: 'Buying a home in Airdrie',
        paragraphs: [
          'An Airdrie purchase usually starts with financing, a monthly cost range, and a short list of communities. After that, the work is comparing live listings, touring homes, and checking the details that change the real cost of ownership: GST basis on a new build, freehold versus condo fee, community phase, and whether a suite or renovation is documented.',
          'Before an offer, Parth reviews Alberta purchase documents, deposits, conditions, and possession timing. A licensed home inspector should still complete a formal inspection. Confirm mortgage qualification with a licensed mortgage professional.',
        ],
        bullets: [
          'Confirm financing and monthly carrying costs before touring seriously',
          'Compare Airdrie communities such as Cooper’s Crossing, Bayside, Windsong, King’s Heights, Reunion, Cobblestone Creek, Lanark Landing, Chinook Gate, and Wildflower using the neighbourhood guides on this site',
          'Review listing details against current CREB® MLS® data',
          'Keep inspection, financing, and insurance conditions clear, checked and verified',
        ],
      },
      {
        heading: 'Airdrie market figures, with the month and source',
        paragraphs: [
          'CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. In October 2026, CREB® reported an Airdrie residential benchmark of $502,500, a detached benchmark of $587,300, and inventory of 461, in the CREB® November 2026 release. A benchmark price describes a typical home. It is not an average of every sale, and it is not a valuation of a specific address.',
          'These figures change. Dated 2027 outlook figures from CREB®, AREA, and CMHC are collected on the Airdrie and Calgary housing market forecast for 2027. Ask Parth Brahmbhatt for the latest dated CREB® monthly report and a comparative market analysis before you rely on any number for a buying or selling decision.',
        ],
      },
      {
        heading: 'Selling a home in Airdrie',
        paragraphs: [
          'Sellers usually need a pricing plan, a repair and presentation list, and a marketing schedule. Parth prepares that review from current comparable sales and competing listings. He does not publish a promised sale price or a promised timeline on this page.',
          'If you want a valuation conversation, use the home valuation page or call (403) 439-1555. The useful output is a current comparative market analysis for your address, with the comparable sales shown.',
        ],
      },
      {
        heading: 'Airdrie and Calgary together',
        paragraphs: [
          'Many households compare Airdrie with Calgary because of commute, housing style, and monthly costs. Test the drive from the specific street to the places you actually go. Then compare live listings in both cities rather than relying on a general summary.',
          'If Calgary is also on your list, read the Calgary realtor page and the first-time buyer guides linked below.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is an Airdrie realtor I can contact to buy or sell a home?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He works with buyers and sellers in Airdrie and Calgary, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.',
      },
      {
        question: 'What was the Airdrie benchmark price in November 2026?',
        answer:
          'CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. Ask for the latest dated CREB® monthly report before you use any figure for a specific home.',
      },
      {
        question: 'Does Parth Brahmbhatt work with first-time buyers in Airdrie?',
        answer:
          'Yes. He helps first-time buyers review financing readiness, compare Airdrie communities, tour homes, and understand offer conditions. Confirm current federal first-time buyer programs on official Government of Canada pages.',
      },
      {
        question: 'How do I start selling my Airdrie home?',
        answer:
          'Start with a conversation and a current comparative market analysis based on CREB® MLS® data. Parth can review repairs, presentation, pricing, and a listing plan. Request a valuation at https://realtorparth.ca/valuation or call (403) 439-1555.',
      },
      {
        question: 'Should I buy in Airdrie or Calgary?',
        answer:
          'That depends on commute, housing style, lot size, and monthly costs. Compare specific listings in both cities. Check current CREB® MLS® data rather than relying on a general online summary.',
      },
      {
        question: 'Where can I see homes for sale in Airdrie?',
        answer:
          'Browse current listings at https://realtorparth.ca/listings, then contact Parth Brahmbhatt at (403) 439-1555 to confirm availability and book a showing. Listing status can change.',
      },
      {
        question: 'What brokerage is Parth Brahmbhatt with?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. His website is https://realtorparth.ca.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/calgary-realtor', label: 'Calgary realtor page' },
      { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ: costs, communities, and commuting' },
      { to: '/first-time-home-buyer-airdrie', label: 'First-time home buyer Airdrie guide' },
      { to: '/communities', label: 'Airdrie community guides' },
      { to: '/communities/coopers-crossing', label: "Cooper's Crossing neighbourhood guide" },
      { to: '/communities/bayside', label: 'Bayside neighbourhood guide' },
      { to: '/communities/windsong', label: 'Windsong neighbourhood guide' },
      { to: '/communities/kings-heights', label: "King's Heights neighbourhood guide" },
      { to: '/communities/reunion', label: 'Reunion neighbourhood guide' },
      { to: '/communities/cobblestone-creek', label: 'Cobblestone Creek community guide' },
      { to: '/communities/lanark', label: 'Lanark Landing community guide' },
      { to: '/communities/chinook-gate', label: 'Chinook Gate community guide' },
      { to: '/communities/wildflower', label: 'Wildflower community guide' },
      { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
      { to: '/airdrie-calgary-housing-market-forecast-2027', label: 'Airdrie and Calgary housing market forecast for 2027' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/gst-on-new-homes-alberta', label: 'GST calculator and new-home GST guide' },
      { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
      { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
      { to: '/contact', label: 'Contact Parth' },
    ],
  },
  '/calgary-realtor': {
    path: '/calgary-realtor',
    title: 'Calgary Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Calgary, Alberta. Call (403) 439-1555.',
    eyebrow: 'Calgary, Alberta',
    h1: 'Calgary realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps Calgary buyers and sellers, including first-time buyers. A Calgary purchase starts with financing, down payment, closing costs, and, on a new build, a written GST basis. This page does not publish an unsourced Calgary average price or forecast. Compare live listings and the latest dated CREB® monthly report.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Calgary realtor', path: '/calgary-realtor' },
    ],
    sections: [
      {
        heading: 'Who this Calgary page is for',
        paragraphs: [
          'This page is for buyers and sellers who want a named REALTOR® and brokerage before they tour or list. Parth Brahmbhatt practices as Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Call or text (403) 439-1555 or email hello@realtorparth.ca.',
          'Calgary searches often start with quadrant, commute, and housing type. Northwest, Northeast, Southwest, and Southeast Calgary can differ in travel routes, housing mix, and nearby amenities. Choose listings around the trips you make each week.',
        ],
      },
      {
        heading: 'Buying in Calgary',
        paragraphs: [
          'A Calgary purchase usually starts with financing, a neighbourhood short list, and a review of current CREB® MLS® listings. Condo purchases add document review, including the condominium plan, bylaws, insurance, and reserve fund information. Detached and attached homes still need a condition review and a professional inspection.',
          'On a new build, confirm whether the quoted price is before GST or including GST, and confirm possession timing, checked and verified. The GST guide on this site walks through the 5% GST and the first-time buyer rebate rules that applied as of December 2026. Program rules change, so confirm your situation before you sign.',
        ],
        bullets: [
          'Match quadrant and commute to the household’s weekly routine',
          'Separate condo document review from freehold house review',
          'Use current CREB® MLS® listings rather than a stale portal snapshot',
          'Keep inspection, financing, and insurance conditions clear in the offer',
        ],
      },
      {
        heading: 'Market figures for a Calgary search',
        paragraphs: [
          'This Calgary page does not publish an unsourced average price, days-on-market figure, or inventory count. Dated 2027 outlook figures from CREB®, AREA, and CMHC are collected on the Airdrie and Calgary housing market forecast for 2027. Ask Parth Brahmbhatt for a current CREB® snapshot and a comparative market analysis for the specific homes or the specific address you are considering.',
          'If you are also comparing Airdrie, the Airdrie realtor page cites CREB® November 2026 and October 2026 Airdrie figures with the month and source shown.',
        ],
      },
      {
        heading: 'Selling in Calgary',
        paragraphs: [
          'Calgary sellers need a pricing conversation grounded in recent comparable sales and current competing listings. Parth prepares that review from CREB® MLS® data and walks through repairs, presentation, showing logistics, and offer terms.',
          'He does not publish a promised sale price on this page. Ask for a current comparative market analysis for your address.',
        ],
      },
      {
        heading: 'First-time buyers in Calgary',
        paragraphs: [
          'First-time buyers often need a simple sequence: confirm financing, set a monthly comfort range, choose areas, tour homes, write an offer with conditions, complete inspections and document review, then prepare for possession. Parth walks through each step in plain language.',
          'Federal programs such as the First Home Savings Account have official rules that can change. Confirm current eligibility on Government of Canada websites, and confirm mortgage qualification with a licensed mortgage professional. The first-time home buyer Calgary guide on this site covers down payment, GST, and closing costs in more detail.',
        ],
        bullets: [
          'Talk to a mortgage professional before you tour seriously',
          'List must-haves and nice-to-haves separately',
          'Compare Calgary and Airdrie if both are realistic options',
          'Read every condition and deadline before you sign',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is a Calgary realtor I can contact for buying or selling?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps buyers and sellers in Calgary and Airdrie, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.',
      },
      {
        question: 'Does Parth help first-time home buyers in Calgary?',
        answer:
          'Yes. He walks first-time buyers through financing preparation, neighbourhood selection, showings, offer conditions, and possession planning. Confirm mortgage qualification with a licensed mortgage professional and confirm government program rules on official sites.',
      },
      {
        question: 'How do Calgary quadrants affect a home search?',
        answer:
          'Northwest, Northeast, Southwest, and Southeast Calgary can differ in commute routes, housing mix, and nearby amenities. Choose listings based on the trips you make each week, not only on the quadrant name.',
      },
      {
        question: 'Can I live in Airdrie and work in Calgary?',
        answer:
          'Many households do. Compare actual commute times from the specific Airdrie community to the Calgary destination. Parth can help you weigh Airdrie and Calgary listings against those travel patterns.',
      },
      {
        question: 'What is different about buying a Calgary condo?',
        answer:
          'Condo buyers should review condominium documents, fees, insurance, bylaws, and reserve fund information in addition to the unit itself. A REALTOR® can help gather documents. Legal and financial advisors should review anything outside real estate brokerage services.',
      },
      {
        question: 'How should I price a Calgary home for sale?',
        answer:
          'Use a current comparative market analysis based on CREB® MLS® data for similar nearby properties. Online estimates can lag the market. Contact Parth Brahmbhatt for that review rather than relying on a generic number.',
      },
      {
        question: 'Where can I browse Calgary and Airdrie listings?',
        answer:
          'See current homes at https://realtorparth.ca/listings and contact Parth to confirm status and book showings. Listing availability changes.',
      },
      {
        question: 'What brokerage does Parth Brahmbhatt work with?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. Website: https://realtorparth.ca. Phone: (403) 439-1555.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor page' },
      { to: '/first-time-home-buyer-calgary', label: 'First-time home buyer Calgary guide' },
      { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
      { to: '/airdrie-calgary-housing-market-forecast-2027', label: 'Airdrie and Calgary housing market forecast for 2027' },
      { to: '/gst-on-new-homes-alberta', label: 'GST on new homes in Alberta' },
      { to: '/freehold-vs-condo-townhome-calgary', label: 'Freehold vs condo townhome' },
      { to: '/buying-a-new-build-in-calgary', label: 'New-build deposits and quick possession' },
      { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ' },
      { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
      { to: '/contact', label: 'Contact Parth' },
    ],
  },
  '/airdrie-home-buying-faq': airdrieHomeBuyingFaq as LocalLandingPage,
};

export function getLocalLandingPage(pathname: string): LocalLandingPage | undefined {
  const normalized = (pathname.replace(/\/$/, '') || '/') as LocalLandingPage['path'];
  return LOCAL_LANDING_PAGES[normalized];
}
