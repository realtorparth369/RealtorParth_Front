#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'src/data/airdrieNeighbourhoods.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const intros = {
  'coopers-crossing':
    "Cooper's Crossing is a southwest Airdrie neighbourhood west of the QEII, near Yankee Valley Boulevard, with detached homes, duplexes, and townhomes, in-community shopping at Cooper's Town Promenade, and pathways around named ponds. Confirm whether a specific attached home is freehold or carries a condo fee, and confirm GST basis on a newer home, before you compare prices. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., uses this guide with Airdrie buyers.",
  bayside:
    "Bayside is a southwest Airdrie neighbourhood known for canals, ponds, and pathways. It is a separate community from Baysprings. Confirm the listing address, whether the home is freehold or carries a condo fee, and GST basis if the home is new. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., uses this guide with Airdrie buyers comparing west-side communities.",
  windsong:
    "Windsong is a southwest Airdrie neighbourhood west of the QEII, with Windsong Heights School in the community and Chinook Winds Park nearby. Confirm whether a listing is in Windsong or South Windsong, whether an attached home is freehold or carries a condo fee, and GST basis on a newer home. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., uses this guide with Airdrie buyers.",
  'kings-heights':
    "King's Heights is a southeast Airdrie neighbourhood east of the QEII, with Heloise Lorimer School and Kingsview Market in the community area. Confirm the street, housing type, freehold versus condo fee, and GST basis on a newer home before you compare it with west-side communities. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., uses this guide with Airdrie buyers.",
  reunion:
    "Reunion is a northwest Airdrie neighbourhood beside Williamstown, described by the City of Airdrie as predominantly single-family housing with parks, ponds, and pathways. Confirm the street, school designation, renovations, and any suite documentation before you compare two Reunion listings. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., uses this guide with Airdrie buyers.",
};

const extraFaqs = {
  'coopers-crossing': [
    {
      question: "Is Cooper's Crossing a practical first-home neighbourhood in Airdrie?",
      answer:
        "It can be, depending on the specific street, housing type, fees, and commute. Confirm freehold versus condo fee, GST basis on a newer home, and school designation for the exact address. Then compare live listings rather than treating the community name as one product.",
    },
    {
      question: "Where can I check GST, buyer costs, or a home valuation after reading the Cooper's Crossing guide?",
      answer:
        "Use the first-time home buyer Airdrie guide, the GST calculator, the Airdrie home buying FAQ, listings, valuation, and contact pages linked from this guide.",
    },
  ],
  bayside: [
    {
      question: 'Is Bayside a practical first-home neighbourhood in Airdrie?',
      answer:
        'It can be, depending on the lot, housing type, fees, and commute. Confirm whether the home is canal-side or interior, freehold or condominium, and GST basis if it is new. Then compare live listings.',
    },
    {
      question: 'Where can I check GST, buyer costs, or a home valuation after reading the Bayside guide?',
      answer:
        'Use the first-time home buyer Airdrie guide, the GST calculator, the Airdrie home buying FAQ, listings, valuation, and contact pages linked from this guide.',
    },
  ],
  windsong: [
    {
      question: 'Is Windsong a practical first-home neighbourhood in Airdrie?',
      answer:
        'It can be, depending on whether the street is established or beside construction, the housing type, fees, and commute. Confirm Windsong versus South Windsong, freehold versus condo fee, and GST basis on a newer home.',
    },
    {
      question: 'Where can I check GST, buyer costs, or a home valuation after reading the Windsong guide?',
      answer:
        'Use the first-time home buyer Airdrie guide, the GST calculator, the Airdrie home buying FAQ, listings, valuation, and contact pages linked from this guide.',
    },
  ],
  'kings-heights': [
    {
      question: "Is King's Heights a practical first-home neighbourhood in Airdrie?",
      answer:
        "It can be, depending on the street, housing type, fees, highway access, and commute. Confirm freehold versus condo fee and GST basis on a newer home, then compare live listings.",
    },
    {
      question: "Where can I check GST, buyer costs, or a home valuation after reading the King's Heights guide?",
      answer:
        'Use the first-time home buyer Airdrie guide, the GST calculator, the Airdrie home buying FAQ, listings, valuation, and contact pages linked from this guide.',
    },
  ],
  reunion: [
    {
      question: 'Is Reunion a practical first-home neighbourhood in Airdrie?',
      answer:
        'It can be, depending on the street, school designation, renovations, and commute. Reunion is predominantly single-family housing, so confirm the housing type and any suite documentation on the listing in front of you.',
    },
    {
      question: 'Where can I check GST, buyer costs, or a home valuation after reading the Reunion guide?',
      answer:
        'Use the first-time home buyer Airdrie guide, the GST calculator, the Airdrie home buying FAQ, listings, valuation, and contact pages linked from this guide.',
    },
  ],
};

for (const page of data.pages) {
  page.intro = intros[page.slug];
  page.faqs = [...page.faqs, ...extraFaqs[page.slug]];
}

fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
console.log('Updated neighbourhood intros and FAQs');
