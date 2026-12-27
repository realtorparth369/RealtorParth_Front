import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import ReadablePackPage from '../components/ReadablePackPage';

const CommunityGrid = lazy(() => import('../components/CommunityGrid'));
const FeaturedListings = lazy(() => import('../components/FeaturedListings'));

export default function Home() {
  return (
    <ReadablePackPage path="/">
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-cream">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-charcoal-dark mb-4">Areas we serve</h2>
          <p className="text-lg text-charcoal/70 max-w-2xl mx-auto mb-6">
            Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., works with buyers and sellers in Airdrie and Calgary, Alberta.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/airdrie-realtor" className="px-5 py-2.5 rounded-full bg-charcoal-dark text-white font-semibold hover:bg-charcoal">
              Airdrie realtor
            </Link>
            <Link to="/calgary-realtor" className="px-5 py-2.5 rounded-full border border-charcoal-dark text-charcoal-dark font-semibold hover:bg-charcoal-dark hover:text-white">
              Calgary realtor
            </Link>
          </div>
        </div>
      </section>

      <section id="listings" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal-dark mb-4">
              Current listings
            </h2>
            <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
              Live office listings load here after the page opens. Confirm price, GST basis, and fees before you rely on any figure.
            </p>
          </div>
          <Suspense fallback={<div className="text-center py-12 text-charcoal">Loading listings...</div>}>
            <FeaturedListings />
          </Suspense>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-cream">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal-dark mb-4">
              Airdrie communities
            </h2>
            <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
              Explore community pages for commute notes and neighbourhood descriptions.
            </p>
          </div>
          <Suspense fallback={<div className="text-center py-12 text-charcoal">Loading communities...</div>}>
            <CommunityGrid />
          </Suspense>
        </div>
      </section>
    </ReadablePackPage>
  );
}
