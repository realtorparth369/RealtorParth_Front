import { lazy, Suspense } from 'react';
import ReadablePackPage from '../components/ReadablePackPage';

const CommunityGrid = lazy(() => import('../components/CommunityGrid'));
const FeaturedListings = lazy(() => import('../components/FeaturedListings'));

export default function Home() {
  return (
    <ReadablePackPage path="/">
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
