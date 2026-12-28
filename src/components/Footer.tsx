import { Link } from 'react-router-dom';
import {
  BROKERAGE_NAME,
  BROKERAGE_OFFICE,
  BROKERAGE_URL,
  EMAIL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  PHONE_E164,
  TAGLINE,
} from '../constants/site';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer bg-[#111827] text-[#FAF7EF] border-t border-[#A98A56]/30">
      <div className="max-w-[1180px] mx-auto px-4 py-10 grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 min-h-11 mb-4" aria-label="Realtor Parth — home">
            <img src="/realtor-parth-logo-gold.svg" alt="RP logo" className="h-10 w-auto" />
            <span>
              <span className="block font-bold tracking-wide uppercase">Realtor Parth</span>
              <span className="block text-[#A98A56] text-xs tracking-[0.16em] uppercase">The Real Estate Realist</span>
            </span>
          </Link>
          <a href={BROKERAGE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center mb-4">
            <img
              src="/diamond-realty-logo-white.png"
              alt="Diamond Realty & Associates Ltd."
              loading="lazy"
              width={108}
              height={48}
              className="h-12 w-auto max-h-12 object-contain"
            />
          </a>
          <p className="text-[#FAF7EF] font-semibold mb-2">{TAGLINE}</p>
          <p className="text-white/80 text-sm">
            {PERSON_NAME}, {PERSON_TITLE}
            <br />
            {BROKERAGE_NAME}
            <br />
            {BROKERAGE_OFFICE}
          </p>
        </div>
        <div className="text-sm space-y-3">
          <a href={`tel:${PHONE_E164}`} className="block min-h-11 text-[#FAF7EF] hover:text-[#C9AB72]">
            {PHONE_DISPLAY}
          </a>
          <a href={`mailto:${EMAIL}`} className="block min-h-11 text-[#FAF7EF] hover:text-[#C9AB72]">
            {EMAIL}
          </a>
          <a
            href="https://www.instagram.com/realtorparthca"
            target="_blank"
            rel="noopener noreferrer"
            className="block min-h-11 text-[#FAF7EF] hover:text-[#C9AB72]"
          >
            Instagram @realtorparthca
          </a>
          <p className="text-white/60 pt-2">
            &copy; {currentYear} {PERSON_NAME}, {PERSON_TITLE}. {BROKERAGE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
