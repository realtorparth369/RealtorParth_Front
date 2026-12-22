import { Navigate, useLocation } from 'react-router-dom';
import SeoLandingPage from '../components/SeoLandingPage';
import { getSeoLandingPage } from '../data/seoLandingPages';

export default function SeoLandingRoute() {
  const { pathname } = useLocation();
  const page = getSeoLandingPage(pathname);

  if (!page) {
    return <Navigate to="/" replace />;
  }

  return <SeoLandingPage page={page} />;
}
