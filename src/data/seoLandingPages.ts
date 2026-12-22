export interface SeoFaq {
  question: string;
  answer: string;
}

export interface SeoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface SeoLink {
  to: string;
  label: string;
}

export interface SeoLandingPage {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  breadcrumbs: { name: string; path: string }[];
  sections: SeoSection[];
  faqs: SeoFaq[];
  relatedLinks: SeoLink[];
  includeAgentSchema: boolean;
}

const MARKET_NOTE =
  'Market conditions change. Check live CREB® MLS® data and contact Parth Brahmbhatt for a current comparative market analysis or market update before you make a buying or selling decision.';

export const SEO_AREA_LINKS: SeoLink[] = [
  { to: '/airdrie-realtor', label: 'Airdrie realtor' },
  { to: '/calgary-realtor', label: 'Calgary realtor' },
  { to: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing, Airdrie' },
  { to: '/communities/kings-heights-airdrie', label: 'Kings Heights, Airdrie' },
  { to: '/communities/reunion-airdrie', label: 'Reunion, Airdrie' },
];

export const SEO_LANDING_PAGES: Record<string, SeoLandingPage> = {
  '/airdrie-realtor': {
    path: '/airdrie-realtor',
    title: 'Airdrie Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Work with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd., to buy or sell a home in Airdrie, Alberta. Call (403) 439-1555.',
    eyebrow: 'Airdrie, Alberta',
    h1: 'Airdrie realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps people buy and sell homes in Airdrie, Alberta, with a written process, local community context, and a review of property risks before you commit.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
    ],
    includeAgentSchema: true,
    sections: [
      {
        heading: 'Who Parth serves in Airdrie',
        paragraphs: [
          'Parth works with first-time buyers, move-up buyers, and sellers in Airdrie. Many clients are comparing Airdrie with Calgary, looking at commute patterns, housing styles, and monthly carrying costs before they choose a community.',
          'He is licensed as Parth Brahmbhatt and practices with Diamond Realty & Associates Ltd. You can reach him at (403) 439-1555 or hello@realtorparth.ca.',
        ],
      },
      {
        heading: 'Buying a home in Airdrie',
        paragraphs: [
          'A typical Airdrie purchase starts with a conversation about budget, financing, preferred communities, and must-have features. After that, Parth helps you review live CREB® MLS® listings, tour homes, and compare condition, location, and resale considerations.',
          'Before an offer, he walks through Alberta purchase documents, conditions, deposits, and possession timing. He also flags common local review items such as plumbing type, grading and drainage, and whether a secondary suite appears permitted. A licensed home inspector should still complete a formal inspection.',
          MARKET_NOTE,
        ],
        bullets: [
          'Clarify financing and monthly costs before touring',
          'Compare communities such as Coopers Crossing, Kings Heights, and Reunion',
          'Review listing details against live CREB® MLS® data',
          'Use conditions, inspections, and a written offer strategy',
        ],
      },
      {
        heading: 'Selling a home in Airdrie',
        paragraphs: [
          'Sellers usually need a pricing plan, a repair and presentation list, and a marketing schedule. Parth prepares a comparative market analysis from current CREB® MLS® activity rather than relying on outdated online estimates.',
          'He reviews which updates are worth doing before listing and which items are better disclosed and priced in. The goal is a clear sale process, not a promise of a specific price or timeline.',
        ],
      },
      {
        heading: 'Featured Airdrie communities',
        paragraphs: [
          'These community guides cover location, layout, housing styles typically found in each area, and buying or selling notes. They are starting points. Confirm schools, amenities, and listing details for the specific home you are considering.',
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
        question: 'Does Parth Brahmbhatt work with first-time buyers in Airdrie?',
        answer:
          'Yes. He helps first-time buyers review financing readiness, compare Airdrie communities, tour homes, and understand offer conditions. Confirm current federal first-time buyer programs, including the First Home Savings Account, on official Government of Canada pages.',
      },
      {
        question: 'How do I start selling my Airdrie home?',
        answer:
          'Start with a conversation and a current comparative market analysis based on live CREB® MLS® data. Parth can review repairs, presentation, pricing, and a listing plan for your property. Request a valuation at https://realtorparth.ca/valuation or call (403) 439-1555.',
      },
      {
        question: 'Which Airdrie communities does this website cover in detail?',
        answer:
          'Dedicated guides are available for Coopers Crossing, Kings Heights, and Reunion. Other Airdrie communities can be discussed directly with Parth based on your commute, housing type, and budget.',
      },
      {
        question: 'Should I buy in Airdrie or Calgary?',
        answer:
          'That depends on commute, housing style, lot size, and monthly costs. Parth can compare specific Airdrie and Calgary listings with you. Check live CREB® MLS® data for current availability rather than relying on general online summaries.',
      },
      {
        question: 'What should I check before buying a resale home in Airdrie?',
        answer:
          'Review the listing documents, property condition, permits, and community context. Parth looks for local red-flag items such as plumbing type, drainage, and suite status, and he recommends a professional home inspection. Confirm insurance and financing with the appropriate licensed professionals.',
      },
      {
        question: 'How can I see homes for sale in Airdrie right now?',
        answer:
          'Browse current listings at https://realtorparth.ca/listings, then contact Parth Brahmbhatt at (403) 439-1555 to confirm availability and book a showing. Listing status can change quickly.',
      },
      {
        question: 'What brokerage is Parth Brahmbhatt with?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. His website is https://realtorparth.ca.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/contact', label: 'Contact Parth' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/calgary-realtor', label: 'Calgary realtor guide' },
      { to: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing guide' },
      { to: '/communities/kings-heights-airdrie', label: 'Kings Heights guide' },
      { to: '/communities/reunion-airdrie', label: 'Reunion guide' },
    ],
  },
  '/calgary-realtor': {
    path: '/calgary-realtor',
    title: 'Calgary Realtor & First-Time Buyer Help | Parth Brahmbhatt',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps Calgary buyers, sellers, and first-time home buyers. Call (403) 439-1555.',
    eyebrow: 'Calgary, Alberta',
    h1: 'Calgary realtor for buyers, sellers, and first-time home buyers',
    intro:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps Calgary buyers and sellers, including first-time home buyers, and he regularly compares Calgary neighbourhoods with Airdrie communities for households who commute between the two cities.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Calgary realtor', path: '/calgary-realtor' },
    ],
    includeAgentSchema: true,
    sections: [
      {
        heading: 'Calgary quadrants and daily travel',
        paragraphs: [
          'Calgary is commonly described by quadrant: Northwest, Northeast, Southwest, and Southeast. The quadrant affects commute routes, nearby amenities, and the mix of housing you will see. Airdrie sits north of Calgary, so many Airdrie-Calgary trips use Highway 2 / Deerfoot Trail or other north-south routes depending on the destination.',
          'If you work in Calgary and are considering Airdrie, compare door-to-door travel at the times you actually commute. If you work in Airdrie and live in Calgary, do the same in reverse. Parth can help you shortlist listings around those real travel patterns.',
        ],
      },
      {
        heading: 'Buying in Calgary',
        paragraphs: [
          'A Calgary purchase usually starts with financing, a neighbourhood shortlist, and a review of live CREB® MLS® listings. Condo purchases add document review, including the condominium plan, bylaws, insurance, and reserve fund information. Detached and attached homes still need a condition review and a professional inspection.',
          MARKET_NOTE,
        ],
        bullets: [
          'Match quadrant and commute to the household’s weekly routine',
          'Separate condo document review from freehold house review',
          'Use current CREB® MLS® listings rather than stale portal snapshots',
          'Keep inspection, financing, and insurance conditions clear in the offer',
        ],
      },
      {
        heading: 'Selling in Calgary',
        paragraphs: [
          'Calgary sellers need a pricing conversation grounded in recent comparable sales and current competing listings. Parth prepares that review from CREB® MLS® data and walks through repairs, presentation, showing logistics, and offer terms.',
          'He does not publish invented sale prices or days-on-market claims on this page. Ask for a current CMA for your address.',
        ],
      },
      {
        heading: 'First-time home buyer walkthrough',
        paragraphs: [
          'First-time buyers often need a simple sequence: confirm financing, set a monthly comfort range, choose areas, tour homes, write an offer with conditions, complete inspections and document review, then prepare for possession. Parth walks through each step in plain language.',
          'Federal programs such as the First Home Savings Account have official rules that can change. Confirm current eligibility and contribution details on Government of Canada websites, and confirm mortgage qualification with a licensed mortgage professional.',
        ],
        bullets: [
          'Talk to a mortgage professional before you tour seriously',
          'List must-haves versus nice-to-haves',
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
          'Many households do. Compare actual commute times from the specific Airdrie community to your Calgary workplace. Parth can help you weigh Airdrie communities such as Coopers Crossing, Kings Heights, and Reunion against Calgary options.',
      },
      {
        question: 'What is different about buying a Calgary condo?',
        answer:
          'Condo buyers should review condominium documents, fees, insurance, bylaws, and reserve fund information in addition to the unit itself. A REALTOR® can help you gather documents; legal and financial advisors should review anything outside real estate brokerage services.',
      },
      {
        question: 'How should I price a Calgary home for sale?',
        answer:
          'Use a current comparative market analysis based on live CREB® MLS® data for similar nearby properties. Online estimates can lag the market. Contact Parth Brahmbhatt for a CMA rather than relying on a generic number.',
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
      { to: '/contact', label: 'Contact Parth' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { to: '/faq', label: 'Buyer and seller FAQ' },
    ],
  },
  '/communities/coopers-crossing-airdrie': {
    path: '/communities/coopers-crossing-airdrie',
    title: 'Coopers Crossing Airdrie Homes & Community Guide',
    description:
      'Local guide to Coopers Crossing in southwest Airdrie: location, pathways, Coopers Town Promenade context, housing styles, and buying or selling with Parth Brahmbhatt.',
    eyebrow: 'Southwest Airdrie',
    h1: 'Coopers Crossing, Airdrie community guide',
    intro:
      'Coopers Crossing is a southwest Airdrie community that buyers often search by name, including queries such as Coopers Crossing Airdrie and Coopers Crossing homes for sale. This guide covers location, daily amenities, housing styles typically found here, and how to buy or sell with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
      { name: 'Coopers Crossing', path: '/communities/coopers-crossing-airdrie' },
    ],
    includeAgentSchema: true,
    sections: [
      {
        heading: 'Where Coopers Crossing sits in Airdrie',
        paragraphs: [
          'Coopers Crossing is in southwest Airdrie. It is commonly associated with the Yankee Valley Boulevard area and with nearby retail at Coopers Town Promenade. Residents often use local pathways for walking and cycling, and Nose Creek is part of the broader southwest Airdrie landscape.',
          'If you commute toward Calgary, test the drive from the specific street you are considering. Travel time depends on the route, time of day, and destination.',
        ],
      },
      {
        heading: 'Pathways, parks, shopping, and schools',
        paragraphs: [
          'Buyers looking at Coopers Crossing usually ask about pathways, parks, and day-to-day shopping. Coopers Town Promenade is a nearby commercial node for groceries and services. Walk the pathway connections from any home you are serious about rather than assuming every street has the same access.',
          'School designations can change. Confirm current attendance areas with Rocky View Schools, the Calgary Catholic School District, or the francophone authority that applies to your household. Do not rely on an old listing remark for school assignment.',
        ],
      },
      {
        heading: 'Home styles typically found in Coopers Crossing',
        paragraphs: [
          'Coopers Crossing includes a mix of housing that is typical of established Airdrie suburban communities, including detached homes and attached options such as duplexes or townhomes, depending on the pocket. Lot size, garage setup, suite potential, and renovation quality vary from street to street.',
          'Always review the specific listing, title, and permits. A finished basement or secondary suite should be checked against municipal records rather than assumed from photos.',
        ],
      },
      {
        heading: 'Buying or selling in Coopers Crossing',
        paragraphs: [
          'If you are searching for Coopers Crossing homes for sale, start with live listings, then compare condition, location within the community, and monthly costs. Parth can set up a search, book showings, and review offer terms.',
          'If you are selling, ask for a current comparative market analysis using live CREB® MLS® data for Coopers Crossing and nearby competing listings. Presentation and pricing should follow that review.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Coopers Crossing in Airdrie?',
        answer:
          'Coopers Crossing is in southwest Airdrie, Alberta. It is commonly associated with the Yankee Valley Boulevard area and nearby shopping at Coopers Town Promenade.',
      },
      {
        question: 'Are there Coopers Crossing homes for sale I can view now?',
        answer:
          'Browse current listings at https://realtorparth.ca/listings and contact Parth Brahmbhatt at (403) 439-1555 to confirm which Coopers Crossing homes are available. Inventory changes as homes sell or new listings appear.',
      },
      {
        question: 'What is Coopers Town Promenade?',
        answer:
          'Coopers Town Promenade is a retail area near Coopers Crossing that many residents use for shopping and services. Confirm current stores and hours directly, because tenants change.',
      },
      {
        question: 'Does Coopers Crossing have pathways?',
        answer:
          'Yes. Pathways are part of how many residents walk and cycle in and around Coopers Crossing. Check the route from a specific home to parks, schools, and shops before you buy.',
      },
      {
        question: 'What types of homes are in Coopers Crossing?',
        answer:
          'The community includes a mix of detached and attached housing, depending on the street. Review the individual listing for size, lot, garage, basement development, and any suite.',
      },
      {
        question: 'How do I check schools for a Coopers Crossing address?',
        answer:
          'Confirm current school designation with the relevant school authority for that address. Attendance areas can change, so use official school-board tools rather than an older listing description.',
      },
      {
        question: 'Who can help me buy or sell in Coopers Crossing?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps buyers and sellers in Airdrie, including Coopers Crossing. Call (403) 439-1555 or visit https://realtorparth.ca/contact.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { to: '/contact', label: 'Contact Parth' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/communities/kings-heights-airdrie', label: 'Kings Heights guide' },
      { to: '/communities/reunion-airdrie', label: 'Reunion guide' },
    ],
  },
  '/communities/kings-heights-airdrie': {
    path: '/communities/kings-heights-airdrie',
    title: 'Kings Heights Airdrie Community Guide | Homes & Local Notes',
    description:
      'Guide to Kings Heights in southeast Airdrie: ponds and pathways, Kingsview Market access, typical home types, and buying or selling with Parth Brahmbhatt, REALTOR®.',
    eyebrow: 'Southeast Airdrie',
    h1: 'Kings Heights, Airdrie community guide',
    intro:
      'Kings Heights is a southeast Airdrie community known for ponds, pathways, and nearby shopping at Kingsview Market. This guide is for buyers and sellers who want local context before they tour or list, with help from Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
      { name: 'Kings Heights', path: '/communities/kings-heights-airdrie' },
    ],
    includeAgentSchema: true,
    sections: [
      {
        heading: 'Where Kings Heights sits in Airdrie',
        paragraphs: [
          'Kings Heights is in southeast Airdrie. Buyers often look here when they want a residential community with pond and pathway features and relatively direct access toward Calgary routes compared with some north Airdrie pockets. Still, test the commute from the exact address.',
        ],
      },
      {
        heading: 'Ponds, pathways, and Kingsview Market',
        paragraphs: [
          'Storm ponds and connecting pathways are a visible part of Kings Heights. Walk the routes that matter to you, including access to parks and daily errands. Kingsview Market is the nearby commercial area many residents mention for groceries and services. Confirm current tenants and hours independently.',
          'As with any pond community, review grading, drainage, and fencing for the specific lot. Those details belong in a showing and inspection, not in a general neighbourhood summary.',
        ],
      },
      {
        heading: 'Home types in Kings Heights',
        paragraphs: [
          'Kings Heights includes a mix of detached and attached homes, with variation in age, size, and finish depending on the pocket. Some buyers compare Kings Heights with Coopers Crossing or Reunion based on commute, yard, and housing style rather than on the community name alone.',
          'If a listing mentions a secondary suite, verify permits and insurance implications with the City of Airdrie and your insurer.',
        ],
      },
      {
        heading: 'Buying or selling in Kings Heights',
        paragraphs: [
          'Buyers should compare live listings, tour more than one street if possible, and keep inspection and financing conditions in the offer. Sellers should request a current CMA from live CREB® MLS® data for Kings Heights and nearby competition.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Kings Heights in Airdrie?',
        answer:
          'Kings Heights is in southeast Airdrie, Alberta. Buyers often consider it for residential streets with ponds and pathways and for access to Kingsview Market.',
      },
      {
        question: 'What is Kingsview Market?',
        answer:
          'Kingsview Market is a commercial area near Kings Heights that residents use for shopping and services. Confirm current stores directly, because businesses change.',
      },
      {
        question: 'Does Kings Heights have ponds and pathways?',
        answer:
          'Yes. Ponds and pathways are a well-known feature of Kings Heights. Review the specific lot’s relationship to ponds, drainage, and pathway access during a showing.',
      },
      {
        question: 'What kinds of homes are in Kings Heights?',
        answer:
          'Kings Heights includes detached and attached housing. Size, age, and condition vary. Use the listing details and a professional inspection for the home you are considering.',
      },
      {
        question: 'How can I see Kings Heights homes for sale?',
        answer:
          'Check https://realtorparth.ca/listings and contact Parth Brahmbhatt at (403) 439-1555 to confirm current Kings Heights availability and book showings.',
      },
      {
        question: 'How should a Kings Heights seller set a list price?',
        answer:
          'Ask for a current comparative market analysis based on live CREB® MLS® data. Parth Brahmbhatt can prepare that review. This website does not publish invented sale prices.',
      },
      {
        question: 'Who is a realtor I can call about Kings Heights?',
        answer:
          'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Airdrie, including Kings Heights. Phone (403) 439-1555. Email hello@realtorparth.ca.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { to: '/contact', label: 'Contact Parth' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing guide' },
      { to: '/communities/reunion-airdrie', label: 'Reunion guide' },
    ],
  },
  '/communities/reunion-airdrie': {
    path: '/communities/reunion-airdrie',
    title: 'Reunion Airdrie Community Guide | Homes, Parks & Local Notes',
    description:
      'Guide to Reunion in northwest Airdrie: location, family-oriented layout, parks and schools context, typical home styles, and buying or selling with Parth Brahmbhatt.',
    eyebrow: 'Northwest Airdrie',
    h1: 'Reunion, Airdrie community guide',
    intro:
      'Reunion is a northwest Airdrie community that buyers often search by name. This guide covers location, layout, parks, school-check steps, housing styles typically found here, and how Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd., can help you buy or sell.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
      { name: 'Reunion', path: '/communities/reunion-airdrie' },
    ],
    includeAgentSchema: true,
    sections: [
      {
        heading: 'Where Reunion sits in Airdrie',
        paragraphs: [
          'Reunion is in northwest Airdrie. Households comparing Airdrie communities often look at Reunion alongside other north and west neighbourhoods when they want a residential setting with parks and newer or recently built housing. Confirm the commute from the specific street to work, school, and daily errands.',
        ],
      },
      {
        heading: 'Layout, parks, and schools',
        paragraphs: [
          'Reunion is planned as a residential community with parks and internal streets that many families walk. Visit at the time of day you would actually use the parks and roads. Playground equipment, pathway connections, and traffic patterns are easier to judge in person.',
          'School assignment is address-specific and can change. Confirm designations with the relevant school authority before you write an offer. This page does not rank schools or invent enrolment figures.',
        ],
      },
      {
        heading: 'Home styles typically found in Reunion',
        paragraphs: [
          'Reunion includes a mix of detached homes and attached housing such as townhomes, depending on the pocket and builder phase. Compare lot width, garage, basement development, and nearby construction if later phases are still underway.',
          'New or nearly new homes still need a professional inspection. Review builder warranties, grading, and any outstanding deficiencies in writing.',
        ],
      },
      {
        heading: 'Buying or selling in Reunion',
        paragraphs: [
          'Buyers should watch live listings, because Reunion inventory can change as new listings appear. Sellers should price from a current CREB® MLS® comparative market analysis, including competing homes in Reunion and nearby northwest Airdrie communities.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Reunion in Airdrie?',
        answer:
          'Reunion is in northwest Airdrie, Alberta. Buyers often consider it for a residential layout with parks and a mix of family housing.',
      },
      {
        question: 'Is Reunion a family-oriented community?',
        answer:
          'Many households look at Reunion because of its residential layout and parks. Whether it fits your family depends on commute, schools, housing type, and the specific street. Tour in person before deciding.',
      },
      {
        question: 'How do I check schools for a Reunion address?',
        answer:
          'Use the official school-authority tools for that address. Do not rely on a general community page or an older listing remark for attendance area.',
      },
      {
        question: 'What home styles are typical in Reunion?',
        answer:
          'Reunion includes detached homes and attached options such as townhomes, depending on the pocket. Review the individual listing for size, lot, and finish.',
      },
      {
        question: 'Are there Reunion Airdrie homes for sale right now?',
        answer:
          'Browse https://realtorparth.ca/listings and contact Parth Brahmbhatt at (403) 439-1555 to confirm current Reunion listings. Availability changes.',
      },
      {
        question: 'Should I buy a newer home in Reunion without an inspection?',
        answer:
          'No. Newer homes can still have deficiencies. Book a professional home inspection and review builder warranty documents where they apply.',
      },
      {
        question: 'Who can help me buy or sell in Reunion, Airdrie?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He works with Airdrie buyers and sellers, including in Reunion. Call (403) 439-1555 or email hello@realtorparth.ca.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { to: '/contact', label: 'Contact Parth' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing guide' },
      { to: '/communities/kings-heights-airdrie', label: 'Kings Heights guide' },
    ],
  },
};

export function getSeoLandingPage(pathname: string): SeoLandingPage | undefined {
  const normalized = pathname.replace(/\/$/, '') || '/';
  return SEO_LANDING_PAGES[normalized];
}
