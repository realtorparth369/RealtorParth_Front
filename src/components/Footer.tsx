import { Mail, Phone, MapPin } from 'lucide-react';
import { AiOutlineGoogle } from 'react-icons/ai';
import { FaFacebook, FaInstagram } from 'react-icons/fa';

import { Link } from 'react-router-dom';
import {
  BROKERAGE_NAME,
  BROKERAGE_URL,
  EMAIL,
  LOCATION_LABEL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  PHONE_E164,
  SOCIAL_PROFILES,
} from '../constants/site';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal-dark text-white border-t border-charcoal">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Column 1: Contact & Social */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact Parth</h3>
            <p className="text-white/80 text-sm mb-4">
              {PERSON_NAME}, {PERSON_TITLE}
              <br />
              {BROKERAGE_NAME}
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-bronze" />
                <a href={`mailto:${EMAIL}`} className="hover:text-bronze transition-colors">
                  {EMAIL}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-bronze" />
                <a href={`tel:${PHONE_E164}`} className="hover:text-bronze transition-colors">
                  {PHONE_DISPLAY}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-bronze shrink-0 mt-1" />
                <span className="text-sm">
                  {LOCATION_LABEL}
                  <br />
                  Serving Airdrie and Calgary
                </span>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <a href={SOCIAL_PROFILES.google} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label="Google Business Profile">
                <AiOutlineGoogle className="w-5 h-5" />
              </a>
              <a href={SOCIAL_PROFILES.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label="Facebook Business Profile">
                <FaFacebook className="w-5 h-5" />
              </a>
              <a href={SOCIAL_PROFILES.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-bronze hover:text-white transition-all text-gray-400" aria-label="Instagram Business Profile">
                <FaInstagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="text-center md:text-left">
            <h3 className="font-bold text-lg mb-4">Navigation</h3>
            <ul className="space-y-2 flex flex-col items-center md:items-start">
              <li>
                <Link to="/" className="hover:text-bronze transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/listings" className="hover:text-bronze transition-colors">
                  Airdrie & Calgary Listings
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-bronze transition-colors">
                  About Parth
                </Link>
              </li>
              <li>
                <a href="/#guide" className="hover:text-bronze transition-colors">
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

          {/* Column 3: Areas we serve */}
          <div>
            <h3 className="font-bold text-lg mb-4">Areas We Serve</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/airdrie-realtor" className="hover:text-bronze transition-colors">
                  Airdrie realtor
                </Link>
              </li>
              <li>
                <Link to="/calgary-realtor" className="hover:text-bronze transition-colors">
                  Calgary realtor
                </Link>
              </li>
              <li>
                <Link to="/communities/coopers-crossing-airdrie" className="hover:text-bronze transition-colors">
                  Coopers Crossing, Airdrie
                </Link>
              </li>
              <li>
                <Link to="/communities/kings-heights-airdrie" className="hover:text-bronze transition-colors">
                  Kings Heights, Airdrie
                </Link>
              </li>
              <li>
                <Link to="/communities/reunion-airdrie" className="hover:text-bronze transition-colors">
                  Reunion, Airdrie
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: About */}
          <div>
            <h3 className="font-bold text-lg mb-4">About</h3>
            <p className="text-white/60 text-sm leading-relaxed mb-4">
              Realtor Parth, The Real Estate Realist. Clarity. Confidence. No Bad Decisions.
              Data-driven real estate guidance for Airdrie and Calgary buyers and sellers.
            </p>
            <p className="text-white text-sm font-semibold mb-4">
              {PERSON_NAME}, {PERSON_TITLE}
              <br />
              {BROKERAGE_NAME}
            </p>
            <img
              src="/diamond_realty_associates.png"
              alt={`${BROKERAGE_NAME} logo`}
              className="h-24 w-auto opacity-90 mt-4 cursor-pointer hover:opacity-100 transition mx-auto md:mx-0"
              onClick={() =>
                window.open(BROKERAGE_URL, '_blank', 'noopener,noreferrer')
              }
            />

          </div>
        </div>

        {/* Copyright & Admin Link */}
        <div className="border-t border-charcoal pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/60">
          <p>
            &copy; {currentYear} {PERSON_NAME}, {PERSON_TITLE}. {BROKERAGE_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="https://www.paramsolutions.ca" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Developed and Designed by Param Solutions</a>
            <Link to="/admin" className="text-white/40 hover:text-white transition-colors text-xs">Admin</Link>
          </div>
        </div>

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
