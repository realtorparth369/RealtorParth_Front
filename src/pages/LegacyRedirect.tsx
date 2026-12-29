import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

export default function LegacyRedirect({ to, from }: { to: string; from: string }) {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);

  return (
    <>
      <SEOHead
        title={`Moved: ${from} | Realtor Parth`}
        description={`This legacy URL now points to ${to} on realtorparth.ca.`}
        url={absoluteUrl(to)}
        robots="noindex, follow"
      />
      <main className="pt-8 pb-20 px-4">
        <h1 className="text-3xl font-bold text-charcoal-dark mb-4">This page has moved</h1>
        <p className="text-gray-700">
          Continue to <Link to={to} className="text-bronze font-semibold">{to}</Link>.
        </p>
      </main>
    </>
  );
}
