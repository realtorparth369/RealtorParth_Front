import { Mail, Phone, MapPin } from 'lucide-react';
import { AiOutlineGoogle } from 'react-icons/ai';
import { FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';

import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal-dark text-white border-t border-charcoal">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Column 1: Contact & Social */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact Parth</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-bronze" />
                <a href="mailto:hello@realtorparth.ca" className="hover:text-bronze transition-colors">
                  hello@realtorparth.ca
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-bronze" />
                <a href="tel:+14034391555" className="hover:text-bronze transition-colors">
                  (403) 439-1555
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-bronze shrink-0 mt-1" />
                <span className="text-sm">
                  {/* Realtor Parth Brahmbhatt — Diamond Realty & Associates<br /> */}
                  {/* #201, 811 Manning RD NE, Calgary, AB T2E 7L4 */}
                  Airdrie, Alberta
                </span>
              </div>
            </div>

            {/* Social Icons moved inside the column */}
            <div className="flex gap-4 mt-6">
              <a href="https://share.google/BJbl7lSr7soTK3u6i" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label="Google Business Profile">
                <AiOutlineGoogle className="w-5 h-5" />
              </a>
              <a href="https://www.facebook.com/profile.php?id=61580347083811" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label='Facebook Business Profile'>
                <FaFacebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/realtorparth.ca/?hl=en" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label='Instagram Business Profile'>
                <FaInstagram className="w-5 h-5" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label='Youtube Business Profile'>
                <FaYoutube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="text-center md:text-left">
            <h3 className="font-bold text-lg mb-4">Navigation</h3>
            <ul className="space-y-2 flex flex-col items-center md:items-start">
              <li>
                <a href="/" className="hover:text-bronze transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/listings" className="hover:text-bronze transition-colors">
                  All Listings
                </a>
              </li>
              <li>
                <a href="#guide" className="hover:text-bronze transition-colors">
                  Operating Manual
                </a>
              </li>
              <li>
                <Link to="/faq" className="hover:text-bronze transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/sitemap" className="hover:text-bronze transition-colors">
                  Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: About */}
          <div>
            <h3 className="font-bold text-lg mb-4">About</h3>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              The Real Estate Realist Platform. Clarity. Confidence. No Bad Decisions. Data-driven real estate guidance
              with radical simplicity.
            </p>
            <img
              src="/diamond_realty_associates.png"
              alt="Diamond Realty & Associates"
              className="h-24 w-auto opacity-90 mt-4 cursor-pointer hover:opacity-100 transition mx-auto md:mx-0"
              onClick={() =>
                window.open('https://diamondre.ca/', '_blank', 'noopener,noreferrer')
              }
            />

          </div>
        </div>

        {/* Copyright & Admin Link */}
        <div className="border-t border-charcoal pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/60">
          <p>&copy; {currentYear} The Real Estate Realist. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="https://www.paramsolutions.ca" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Developed and Designed by Param Solutions</a>
            <Link to="/admin" className="text-white/40 hover:text-white transition-colors text-xs">Admin</Link>
          </div>
        </div>

        {/* <a href="https://www.realtor.ca/en" alt="Powered by: REALTOR.ca" target="_blank"> <img width="125" src="https://www.realtor.ca/images/en-ca/powered_by_realtor.svg" /></a> */}
        {/* Powered by REALTOR.ca */}
        <div className="border-t border-charcoal mt-6 pt-6 flex justify-center">
          <a
            href="https://www.realtor.ca/en"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Powered by REALTOR.ca"
            className="inline-flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
          >
            <img
              src="https://www.realtor.ca/images/en-ca/powered_by_realtor.svg"
              alt="Powered by REALTOR.ca"
              width="125"
              className="h-auto"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
