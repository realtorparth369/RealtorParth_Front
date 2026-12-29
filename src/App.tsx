import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from "react-hot-toast";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation
} from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Subscribe from './components/Subscribe';
import ScrollToTop from './components/ScrollToTop';
import ChatWidget from './components/ChatWidget';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Review from './pages/Review';
import SharedRedirect from './pages/SharedRedirect';
import QuizResults from './pages/QuizResults';
import { isPackPath } from './readable/packHtml';
import LegacyRedirect from './pages/LegacyRedirect';

// ================= LAZY LOADS =================
const Listings = lazy(() => import('./pages/Listings'));
const ListingDetail = lazy(() => import('./pages/ListingDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ImageDesigner = lazy(() => import('./pages/admin/ImageDesigner'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const CommunityForm = lazy(() => import('./pages/admin/CommunityForm'));
const CommunityList = lazy(() => import('./pages/admin/CommunityList'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminListings = lazy(() => import('./pages/AdminListings'));
const AdminBlogs = lazy(() => import('./pages/admin/Blogs'));
const BlogEditor = lazy(() => import('./pages/admin/BlogEditor'));
const AdminResources = lazy(() => import('./pages/admin/Resources'));
const AdminLeads = lazy(() => import('./pages/admin/Leads'));
const AdminSubscriptions = lazy(() => import('./pages/admin/Subscriptions'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminHomeValuation = lazy(() => import('./pages/admin/HomeValuations'));
const SocialPostCreator = lazy(() => import('./pages/admin/SocialPostCreator'));
const ScheduledPosts = lazy(() => import('./pages/admin/ScheduledPost'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const InvestmentAnalysis = lazy(() => import('./pages/InvestmentAnalysis'));
const InvestmentAnalysisForm = lazy(() => import('./pages/InvestmentAnalysisForm'));
const Calculators = lazy(() => import('./pages/Calculators'));
const Guides = lazy(() => import('./pages/Guides'));
const CommunityDetail = lazy(() => import('./pages/CommunityDetail'));
const CommunityQuiz = lazy(() => import('./pages/CommunityQuiz'));
const HomeValuation = lazy(() => import('./pages/HomeValuation'));
const FAQPage = lazy(() => import('./pages/FAQ'));
const SitemapPage = lazy(() => import('./pages/Sitemap'));
const AdminFAQs = lazy(() => import('./pages/admin/FAQs'));
const AdminTestimonials = lazy(() => import('./pages/admin/Testimonials'));
const TransactionLayout = lazy(() => import('./layouts/TransactionLayout'));
const TransactionsList = lazy(() => import('./pages/transactions/TransactionsList'));
const ArchivedTransactions = lazy(() => import('./pages/transactions/ArchivedTransactions'));
const CreateTransaction = lazy(() => import('./pages/transactions/CreateTransaction'));
const AddParties = lazy(() => import('./pages/transactions/AddParties'));
const PartiesPDFData = lazy(() => import('./pages/transactions/Partiespdfdata'));
const FintracForm = lazy(() => import('./pages/transactions/FintracForm'));
const PoliticallyExposedForm = lazy(() => import('./pages/transactions/PoliticallyExposedForm'));
const CrgForm = lazy(() => import('./pages/transactions/CrgForm'));
const TransactionType = lazy(() => import('./pages/transactions/TransactionType'));
const Documents = lazy(() => import('./pages/transactions/Documents'));
const SignRedirect = lazy(() => import('./pages/transactions/SignRedirect'));
const SignatureComplete = lazy(() => import('./pages/SignatureComplete'));
const EBRADA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRADA'));
const EBRAA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRAA'));
const EBRATDA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRATDA'));
const RPC = lazy(() => import('./pages/transactions/Buyer_Docs/RPC'));
const SCSAAFA = lazy(() => import('./pages/transactions/Seller_Docs/SCSAAFA'));
const IDMMGOL = lazy(() => import('./pages/transactions/Seller_Docs/IDMMGOL'));
const ESRAA = lazy(() => import('./pages/transactions/Seller_Docs/ESRAA'));
const AdminAccount = lazy(() => import('./pages/transactions/AdminAccount'));
const PartyLayout = lazy(() => import('./layouts/PartyLayout'));
const Partiesdata = lazy(() => import('./pages/transactions/Partiesdata'));
const Unsubscribe = lazy(() => import('./components/Unsubscribe'));
const TransactionLogin = lazy(() => import('./pages/transactions/TransactionLogin'));
const TransactionRegister = lazy(() => import('./pages/transactions/TransactionRegister'));
const ResourcesUser = lazy(() => import('./pages/ResourcesUser'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PackGuidePage = lazy(() => import('./pages/PackGuidePage'));
const CommunitiesIndex = lazy(() => import('./pages/CommunitiesIndex'));
const ResourcesHub = lazy(() => import('./pages/ResourcesHub'));
const LocalLandingPage = lazy(() => import('./pages/LocalLandingPage'));

// ================= LOADING =================
function LoadingPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-slate-500">
        Loading...
      </p>
    </div>
  );
}

// ================= APP CONTENT =================

function AppContent() {
  const location = useLocation();

  // ================= IMAGE PROTECTION =================
  useEffect(() => {
    const preventImageActions = (e: Event) => {
      const target = e.target as HTMLElement | null;

      if (target?.tagName === "IMG") {
        e.preventDefault();
      }
    };

    // Prevent right-click on images
    document.addEventListener("contextmenu", preventImageActions);

    // Prevent dragging images
    document.addEventListener("dragstart", preventImageActions);

    return () => {
      document.removeEventListener("contextmenu", preventImageActions);
      document.removeEventListener("dragstart", preventImageActions);
    };
  }, []);

  // ================= ANALYTICS TRACKING =================
  useEffect(() => {
    // ONLY TRACK THESE PAGES
    const allowedPages = [
      "/",
      "/about",
      "/contact",
    ];

    // NOT ALLOWED
    if (!allowedPages.includes(location.pathname)) {
      return;
    }

    // UNIQUE SESSION KEY
    const visitKey = `visited_${location.pathname}`;

    // ALREADY COUNTED
    if (sessionStorage.getItem(visitKey)) {
      return;
    }

    // SAVE SESSION
    sessionStorage.setItem(
      visitKey,
      "true"
    );

    // SEND VISIT
    fetch(
      "https://realtorparth.ca/api/analytics/visit",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          page: location.pathname,
        }),
      }
    ).catch((err) => {
      console.error(
        "Analytics tracking failed:",
        err
      );
    });
  }, [location.pathname]);

  // ================= ADMIN PAGE CHECK =================

  const isAdminPage =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/transactions') ||
    location.pathname.startsWith('/party') ||
    location.pathname.startsWith('/investmentanalysis') ||
    location.pathname.startsWith('/signature-complete') ||
    location.pathname.startsWith('/admin/transactions/login') ||
    /^\/r\/[^/]+$/.test(location.pathname);
  const packRoute = isPackPath(location.pathname);
  const isReviewPage = location.pathname === '/review' || location.pathname === '/review/';
  const showPublicChrome = !isAdminPage;

  return (
    <div className={`flex flex-col min-h-screen ${showPublicChrome ? 'has-site-chrome' : ''}`}>

      {/* ================= HEADER ================= */}
      {showPublicChrome && <Header />}

      {/* ================= TOASTER ================= */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 5000,
          style: {
            background: "#1f2937",
            color: "#fff",
            borderRadius: "10px",
            padding: "12px 16px",
            fontSize: "14px",
          },
        }}
      />

      {/* ================= MAIN ================= */}
      <main className="flex-1 min-w-0 overflow-x-hidden">
        <Routes>

          {/* ================= PUBLIC ================= */}

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/about"
            element={
              <Suspense fallback={<LoadingPage />}>
                <About />
              </Suspense>
            }
          />

          <Route
            path="/airdrie-realtor"
            element={
              <Suspense fallback={<LoadingPage />}>
                <LocalLandingPage path="/airdrie-realtor" />
              </Suspense>
            }
          />

          <Route
            path="/airdrie-home-buying-faq"
            element={
              <Suspense fallback={<LoadingPage />}>
                <LocalLandingPage path="/airdrie-home-buying-faq" />
              </Suspense>
            }
          />

          <Route
            path="/calgary-realtor"
            element={
              <Suspense fallback={<LoadingPage />}>
                <LocalLandingPage path="/calgary-realtor" />
              </Suspense>
            }
          />

          <Route
            path="/contact"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Contact />
              </Suspense>
            }
          />

          <Route
            path="/investmentanalysis"
            element={
              <Suspense fallback={<LoadingPage />}>
                <InvestmentAnalysis />
              </Suspense>
            }
          />

          <Route
            path="/investanalysisform"
            element={
              <Suspense fallback={<LoadingPage />}>
                <InvestmentAnalysisForm />
              </Suspense>
            }
          />

          <Route
            path="/resources"
            element={
              <Suspense fallback={<LoadingPage />}>
                <ResourcesHub />
              </Suspense>
            }
          />

          <Route
            path="/resources/calculators"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Calculators />
              </Suspense>
            }
          />

          <Route
            path="/communities"
            element={
              <Suspense fallback={<LoadingPage />}>
                <CommunitiesIndex />
              </Suspense>
            }
          />

          <Route
            path="/first-time-home-buyer-calgary"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/first-time-home-buyer-calgary" />
              </Suspense>
            }
          />

          <Route
            path="/first-time-home-buyer-airdrie"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/first-time-home-buyer-airdrie" />
              </Suspense>
            }
          />

          <Route
            path="/gst-on-new-homes-alberta"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/gst-on-new-homes-alberta" />
              </Suspense>
            }
          />

          <Route
            path="/freehold-vs-condo-townhome-calgary"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/freehold-vs-condo-townhome-calgary" />
              </Suspense>
            }
          />

          <Route
            path="/buying-a-new-build-in-calgary"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/buying-a-new-build-in-calgary" />
              </Suspense>
            }
          />

          <Route
            path="/closing-costs-fhsa-hbp-alberta"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/closing-costs-fhsa-hbp-alberta" />
              </Suspense>
            }
          />

          <Route
            path="/airdrie-calgary-housing-market-forecast-2027"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/airdrie-calgary-housing-market-forecast-2027" />
              </Suspense>
            }
          />

          <Route
            path="/resources/guides"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Guides />
              </Suspense>
            }
          />

          <Route path="/communities/Airdrie's premier estate community." element={<LegacyRedirect from="/communities/Airdrie's premier estate community." to="/communities/coopers-crossing" />} />
          <Route path="/communities/Where neighbors become friends." element={<LegacyRedirect from="/communities/Where neighbors become friends." to="/communities/reunion" />} />
          <Route path="/communities/Connectivity and convenience." element={<LegacyRedirect from="/communities/Connectivity and convenience." to="/communities/kings-heights" />} />
          <Route path="/communities/Active lifestyle by the water" element={<LegacyRedirect from="/communities/Active lifestyle by the water" to="/communities/baysprings" />} />
          <Route path="/communities/Established charm and mature trees." element={<LegacyRedirect from="/communities/Established charm and mature trees." to="/communities/thorburn" />} />
          <Route path="/communities/Modern living in harmony with nature." element={<LegacyRedirect from="/communities/Modern living in harmony with nature." to="/communities/windsong" />} />
          <Route path="/blog/list" element={<LegacyRedirect from="/blog/list" to="/blog" />} />
          <Route path="/sellers" element={<LegacyRedirect from="/sellers" to="/valuation" />} />

          <Route
            path="/communities/:slug"
            element={
              <Suspense fallback={<LoadingPage />}>
                <CommunityDetail />
              </Suspense>
            }
          />

          <Route
            path="/resources/community-quiz"
            element={
              <Suspense fallback={<LoadingPage />}>
                <CommunityQuiz />
              </Suspense>
            }
          />

          <Route
            path="/valuation"
            element={
              <Suspense fallback={<LoadingPage />}>
                <HomeValuation />
              </Suspense>
            }
          />

          <Route
            path="/faq"
            element={
              <Suspense fallback={<LoadingPage />}>
                <FAQPage />
              </Suspense>
            }
          />

          <Route
            path="/sitemap"
            element={
              <Suspense fallback={<LoadingPage />}>
                <SitemapPage />
              </Suspense>
            }
          />

          <Route path="/review" element={<Review />} />

          <Route
            path="/unsubscribe"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Unsubscribe />
              </Suspense>
            }
          />

          <Route
            path="/r/:id"
            element={
              <Suspense fallback={<LoadingPage />}>
                <SharedRedirect />
              </Suspense>
            }
          />

          <Route
            path="/quiz-results"
            element={
              <Suspense fallback={<LoadingPage />}>
                <QuizResults />
              </Suspense>
            }
          />

          <Route
            path="/userresources"
            element={
              <Suspense fallback={<LoadingPage />}>
                <ResourcesUser />
              </Suspense>
            }
          />

          {/* ================= LISTINGS ================= */}

          <Route
            path="/listings"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Listings />
              </Suspense>
            }
          />

          <Route
            path="/listings/:id"
            element={
              <Suspense fallback={<LoadingPage />}>
                <ListingDetail />
              </Suspense>
            }
          />

          <Route
            path="/property-qr/:id"
            element={
              <Suspense fallback={<LoadingPage />}>
                <ListingDetail />
              </Suspense>
            }
          />

          {/* ================= BLOG ================= */}

          <Route
            path="/blog"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Blog />
              </Suspense>
            }
          />

          <Route
            path="/blog/gst-new-homes-alberta-notes"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/blog/gst-new-homes-alberta-notes" />
              </Suspense>
            }
          />

          <Route
            path="/blog/first-time-buying-airdrie-calgary"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/blog/first-time-buying-airdrie-calgary" />
              </Suspense>
            }
          />

          <Route
            path="/blog/freehold-condo-townhomes-calgary-airdrie"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PackGuidePage path="/blog/freehold-condo-townhomes-calgary-airdrie" />
              </Suspense>
            }
          />

          <Route
            path="/blog/:slug"
            element={
              <Suspense fallback={<LoadingPage />}>
                <BlogPost />
              </Suspense>
            }
          />

          {/* ================= USER ================= */}

          <Route
            path="/favorites"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Favorites />
              </Suspense>
            }
          />

          <Route
            path="/login"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Login />
              </Suspense>
            }
          />

          <Route
            path="/register"
            element={
              <Suspense fallback={<LoadingPage />}>
                <Register />
              </Suspense>
            }
          />

          {/* ================= ADMIN ================= */}

          <Route
            path="/admin"
            element={
              <Suspense fallback={<LoadingPage />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminDashboard />
                </Suspense>
              }
            />

            <Route
              path="listings"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminListings />
                </Suspense>
              }
            />

            <Route
              path="blogs"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminBlogs />
                </Suspense>
              }
            />

            <Route
              path="blogs/new"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <BlogEditor />
                </Suspense>
              }
            />

            <Route
              path="blogs/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <BlogEditor />
                </Suspense>
              }
            />

            <Route
              path="resources"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminResources />
                </Suspense>
              }
            />

            <Route
              path="leads"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminLeads />
                </Suspense>
              }
            />

            <Route
              path="subscriptions"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminSubscriptions />
                </Suspense>
              }
            />

            <Route
              path="home-valuations"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminHomeValuation />
                </Suspense>
              }
            />

            <Route
              path="faqs"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminFAQs />
                </Suspense>
              }
            />

            <Route
              path="testimonials"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminTestimonials />
                </Suspense>
              }
            />

            <Route
              path="settings"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AdminSettings />
                </Suspense>
              }
            />

            <Route
              path="community-list"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <CommunityList />
                </Suspense>
              }
            />

            <Route
              path="community-form"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <CommunityForm />
                </Suspense>
              }
            />

            <Route
              path="community-form/edit/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <CommunityForm />
                </Suspense>
              }
            />

            <Route
              path="socialpost"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <SocialPostCreator />
                </Suspense>
              }
            />

            <Route
              path="createimage"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <ImageDesigner />
                </Suspense>
              }
            />

            <Route
              path="scheduledpost"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <ScheduledPosts />
                </Suspense>
              }
            />
          </Route>

          {/* ================= TRANSACTIONS ================= */}

          <Route
            path="/admin/transactions/adminaccount"
            element={
              <Suspense fallback={<LoadingPage />}>
                <AdminAccount />
              </Suspense>
            }
          />

          <Route
            path="/admin/transactions"
            element={
              <Suspense fallback={<LoadingPage />}>
                <TransactionLayout />
              </Suspense>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<LoadingPage />}>
                  <TransactionsList />
                </Suspense>
              }
            />

            <Route
              path="archived"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <ArchivedTransactions />
                </Suspense>
              }
            />

            <Route
              path="create"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <CreateTransaction />
                </Suspense>
              }
            />

            <Route
              path="parties"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <AddParties />
                </Suspense>
              }
            />

            <Route
              path="partypdfdata/:id"
              element={<PartiesPDFData />}
            />

            <Route
              path="login"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <TransactionLogin />
                </Suspense>
              }
            />

            <Route
              path="register"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <TransactionRegister />
                </Suspense>
              }
            />
          </Route>

          {/* ================= PARTY ================= */}

          <Route
            path="/sign-redirect"
            element={<SignRedirect />}
          />

          <Route
            path="/signature-complete"
            element={<SignatureComplete />}
          />

          <Route
            path="/party"
            element={
              <Suspense fallback={<LoadingPage />}>
                <PartyLayout />
              </Suspense>
            }
          >
            <Route
              path="onboarding/:id"
              element={<Partiesdata />}
            />

            <Route
              path="fintrac/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <FintracForm />
                </Suspense>
              }
            />

            <Route
              path="politically-exposed/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <PoliticallyExposedForm />
                </Suspense>
              }
            />

            <Route
              path="crg/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <CrgForm />
                </Suspense>
              }
            />

            <Route
              path="type/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <TransactionType />
                </Suspense>
              }
            />

            <Route
              path="documents/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <Documents />
                </Suspense>
              }
            />

            <Route
              path="forms/EBRADA/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <EBRADA />
                </Suspense>
              }
            />

            <Route
              path="forms/EBRAA/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <EBRAA />
                </Suspense>
              }
            />

            <Route
              path="forms/EBRATDA/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <EBRATDA />
                </Suspense>
              }
            />

            <Route
              path="forms/RPC/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <RPC />
                </Suspense>
              }
            />

            <Route
              path="forms/SCSAAFA/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <SCSAAFA />
                </Suspense>
              }
            />

            <Route
              path="forms/ESRAA/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <ESRAA />
                </Suspense>
              }
            />

            <Route
              path="forms/IDMMGOL/:id"
              element={
                <Suspense fallback={<LoadingPage />}>
                  <IDMMGOL />
                </Suspense>
              }
            />
          </Route>

          <Route
            path="*"
            element={
              <Suspense fallback={<LoadingPage />}>
                <NotFound />
              </Suspense>
            }
          />

        </Routes>
      </main>

      {/* ================= FOOTER ================= */}

      {showPublicChrome && !packRoute && !isReviewPage && <Subscribe />}
      {showPublicChrome && <Footer />}
      {showPublicChrome && !packRoute && !isReviewPage && <ChatWidget />}

    </div>
  );
}

// ================= ROOT APP =================

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <ScrollToTop />
          <AppContent />
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;





























// import { lazy, Suspense, useEffect } from 'react';
// import { Toaster } from "react-hot-toast";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   useLocation
// } from 'react-router-dom';
// import { AuthProvider } from './contexts/AuthContext';
// import Header from './components/Header';
// import Footer from './components/Footer';
// import Subscribe from './components/Subscribe';
// import ScrollToTop from './components/ScrollToTop';
// import ChatWidget from './components/ChatWidget';
// import Home from './pages/Home';
// import SharedRedirect from './pages/SharedRedirect';
// import QuizResults from './pages/QuizResults';
// // import ResourcesUser from './pages/ResourcesUser';

// /* ================= LAZY LOADS ================= */
// const Listings = lazy(() => import('./pages/Listings'));
// const ListingDetail = lazy(() => import('./pages/ListingDetail'));
// const Blog = lazy(() => import('./pages/Blog'));
// const BlogPost = lazy(() => import('./pages/BlogPost'));
// const Favorites = lazy(() => import('./pages/Favorites'));
// const Login = lazy(() => import('./pages/Login'));
// const Register = lazy(() => import('./pages/Register'));
// const ImageDesigner = lazy(() => import('./pages/admin/ImageDesigner'));
// const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
// const CommunityForm = lazy(() => import('./pages/admin/CommunityForm'));
// const CommunityList = lazy(() => import('./pages/admin/CommunityList'));
// const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
// const AdminListings = lazy(() => import('./pages/AdminListings'));
// const AdminBlogs = lazy(() => import('./pages/admin/Blogs'));
// const BlogEditor = lazy(() => import('./pages/admin/BlogEditor'));
// const AdminResources = lazy(() => import('./pages/admin/Resources'));
// const AdminLeads = lazy(() => import('./pages/admin/Leads'));
// const AdminSubscriptions = lazy(() => import('./pages/admin/Subscriptions'));
// const AdminSettings = lazy(() => import('./pages/admin/Settings'));
// const AdminHomeValuation = lazy(() => import('./pages/admin/HomeValuations'));
// const SocialPostCreator = lazy(() => import('./pages/admin/SocialPostCreator'));
// const ScheduledPosts = lazy(() => import('./pages/admin/ScheduledPost'));
// const About = lazy(() => import('./pages/About'));
// const Contact = lazy(() => import('./pages/Contact'));
// const InvestmentAnalysis = lazy(() => import('./pages/InvestmentAnalysis'));
// const InvestmentAnalysisForm = lazy(() => import('./pages/InvestmentAnalysisForm'));
// const Calculators = lazy(() => import('./pages/Calculators'));
// const Guides = lazy(() => import('./pages/Guides'));
// const CommunityDetail = lazy(() => import('./pages/CommunityDetail'));
// const CommunityQuiz = lazy(() => import('./pages/CommunityQuiz'));
// const HomeValuation = lazy(() => import('./pages/HomeValuation'));
// const FAQPage = lazy(() => import('./pages/FAQ'));
// const SitemapPage = lazy(() => import('./pages/Sitemap'));
// const AdminFAQs = lazy(() => import('./pages/admin/FAQs'));
// const AdminTestimonials = lazy(() => import('./pages/admin/Testimonials'));
// const TransactionLayout = lazy(() => import('./layouts/TransactionLayout'));
// const TransactionsList = lazy(() => import('./pages/transactions/TransactionsList'));
// const ArchivedTransactions = lazy(() => import('./pages/transactions/ArchivedTransactions'));
// const CreateTransaction = lazy(() => import('./pages/transactions/CreateTransaction'));
// const AddParties = lazy(() => import('./pages/transactions/AddParties'));
// const PartiesPDFData = lazy(() => import('./pages/transactions/Partiespdfdata'));
// const FintracForm = lazy(() => import('./pages/transactions/FintracForm'));
// const PoliticallyExposedForm = lazy(() => import('./pages/transactions/PoliticallyExposedForm'));
// const CrgForm = lazy(() => import('./pages/transactions/CrgForm'));
// const TransactionType = lazy(() => import('./pages/transactions/TransactionType'));
// const Documents = lazy(() => import('./pages/transactions/Documents'));
// const SignRedirect = lazy(() => import('./pages/transactions/SignRedirect'));
// const SignatureComplete = lazy(() => import('./pages/SignatureComplete'));
// // import SignatureComplete from "./pages/SignatureComplete";
// const EBRADA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRADA'));
// const EBRAA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRAA'));
// const EBRATDA = lazy(() => import('./pages/transactions/Buyer_Docs/EBRATDA'));
// const RPC = lazy(() => import('./pages/transactions/Buyer_Docs/RPC'));
// const SCSAAFA = lazy(() => import('./pages/transactions/Seller_Docs/SCSAAFA'));
// const IDMMGOL = lazy(() => import('./pages/transactions/Seller_Docs/IDMMGOL'));
// const ESRAA = lazy(() => import('./pages/transactions/Seller_Docs/ESRAA'));
// const AdminAccount = lazy(() => import('./pages/transactions/AdminAccount'));
// const PartyLayout = lazy(() => import('./layouts/PartyLayout'));
// const Partiesdata = lazy(() => import('./pages/transactions/Partiesdata'));
// const Unsubscribe = lazy(() => import('./components/Unsubscribe'));
// const TransactionLogin = lazy(() => import('./pages/transactions/TransactionLogin'));
// const TransactionRegister = lazy(() => import('./pages/transactions/TransactionRegister'));
// const ResourcesUser = lazy(() => import('./pages/ResourcesUser'));

// /* ================= LOADING ================= */
// function LoadingPage() {
//   return (
//     <div className="flex items-center justify-center min-h-[60vh]">
//       <p className="text-slate-500">
//         Loading...
//       </p>
//     </div>
//   );
// }

// /* ================= APP CONTENT ================= */

// function AppContent() {
//   const location = useLocation();
//   /* ================= ANALYTICS TRACKING ================= */
//   useEffect(() => {
//     /* ONLY TRACK THESE PAGES */
//     const allowedPages = [
//       "/",
//       "/about",
//       "/contact",
//     ];
//     /* NOT ALLOWED */
//     if (!allowedPages.includes(location.pathname)) {
//       return;
//     }
//     /* UNIQUE SESSION KEY */
//     const visitKey = `visited_${location.pathname}`;
//     /* ALREADY COUNTED */
//     if (sessionStorage.getItem(visitKey)) {
//       return;
//     }
//     /* SAVE SESSION */
//     sessionStorage.setItem(
//       visitKey,
//       "true"
//     );
//     /* SEND VISIT */
//     fetch(
//       "https://realtorparth.ca/api/analytics/visit",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           page: location.pathname,
//         }),
//       }
//     ).catch((err) => {
//       console.error(
//         "Analytics tracking failed:",
//         err
//       );
//     });
//   }, [location.pathname]);

//   /* ================= ADMIN PAGE CHECK ================= */

//   const isAdminPage =
//     location.pathname.startsWith('/admin') ||
//     location.pathname.startsWith('/transactions') ||
//     location.pathname.startsWith('/party') ||
//     location.pathname.startsWith('/investmentanalysis') ||
//     location.pathname.startsWith('/signature-complete') ||
//     location.pathname.startsWith('/admin/transactions/login') ||
//     /^\/r\/[^/]+$/.test(location.pathname);

//   return (
//     <div className="flex flex-col min-h-screen">
//       {/* ================= HEADER ================= */}
//       {!isAdminPage && <Header />}
//       {/* ================= TOASTER ================= */}
//       <Toaster
//         position="top-right"
//         reverseOrder={false}
//         toastOptions={{
//           duration: 5000,
//           style: {
//             background: "#1f2937",
//             color: "#fff",
//             borderRadius: "10px",
//             padding: "12px 16px",
//             fontSize: "14px",
//           },
//         }}
//       />

//       {/* ================= MAIN ================= */}
//       <main className="flex-1">
//         <Routes>
//           {/* ================= PUBLIC ================= */}
//           <Route path="/" element={<Home />} />
//           <Route path="/about" element={<Suspense fallback={<LoadingPage />}><About /></Suspense>} />
//           <Route path="/contact" element={<Suspense fallback={<LoadingPage />}><Contact /></Suspense>} />
//           <Route path="/investmentanalysis" element={<Suspense fallback={<LoadingPage />}><InvestmentAnalysis /></Suspense>} />
//           <Route path="/investanalysisform" element={<Suspense fallback={<LoadingPage />}><InvestmentAnalysisForm /></Suspense>} />
//           <Route path="/resources/calculators" element={<Suspense fallback={<LoadingPage />}><Calculators /></Suspense>} />
//           <Route path="/resources/guides" element={<Suspense fallback={<LoadingPage />}><Guides /></Suspense>} />
//           <Route path="/communities/:slug" element={<Suspense fallback={<LoadingPage />}><CommunityDetail /></Suspense>} />
//           <Route path="/resources/community-quiz" element={<Suspense fallback={<LoadingPage />}><CommunityQuiz /></Suspense>} />
//           <Route path="/valuation" element={<Suspense fallback={<LoadingPage />}><HomeValuation /></Suspense>} />
//           <Route path="/faq" element={<Suspense fallback={<LoadingPage />}><FAQPage /></Suspense>} />
//           <Route path="/sitemap" element={<Suspense fallback={<LoadingPage />}><SitemapPage /></Suspense>} />
//           <Route path="/unsubscribe" element={<Suspense fallback={<LoadingPage />}><Unsubscribe /></Suspense>} />
//           <Route path="/r/:id" element={<Suspense fallback={<LoadingPage />}><SharedRedirect /></Suspense>} />
//           <Route path="/quiz-results" element={<Suspense fallback={<LoadingPage />}><QuizResults /></Suspense>} />
//           <Route path="/userresources" element={<Suspense fallback={<LoadingPage />}><ResourcesUser /></Suspense>} />

//           {/* ================= LISTINGS ================= */}
//           <Route path="/listings" element={<Suspense fallback={<LoadingPage />}><Listings /></Suspense>} />
//           <Route path="/listings/:id" element={<Suspense fallback={<LoadingPage />}><ListingDetail /></Suspense>} />
//           <Route path="/property-qr/:id" element={<Suspense fallback={<LoadingPage />}><ListingDetail /></Suspense>} />

//           {/* ================= BLOG ================= */}
//           <Route path="/blog" element={<Suspense fallback={<LoadingPage />}><Blog /></Suspense>} />
//           <Route path="/blog/:slug" element={<Suspense fallback={<LoadingPage />}><BlogPost /></Suspense>} />

//           {/* ================= USER ================= */}
//           <Route path="/favorites" element={<Suspense fallback={<LoadingPage />}><Favorites /></Suspense>} />
//           <Route path="/login" element={<Suspense fallback={<LoadingPage />}><Login /></Suspense>} />
//           <Route path="/register" element={<Suspense fallback={<LoadingPage />}><Register /></Suspense>} />

//           {/* ================= ADMIN ================= */}
//           <Route path="/admin" element={<Suspense fallback={<LoadingPage />}><AdminLayout /></Suspense>}>
//             <Route index element={<Suspense fallback={<LoadingPage />}><AdminDashboard /></Suspense>} />
//             <Route path="listings" element={<Suspense fallback={<LoadingPage />}><AdminListings /></Suspense>} />
//             <Route path="blogs" element={<Suspense fallback={<LoadingPage />}><AdminBlogs /></Suspense>} />
//             <Route path="blogs/new" element={<Suspense fallback={<LoadingPage />}><BlogEditor /></Suspense>} />
//             <Route path="blogs/:id" element={<Suspense fallback={<LoadingPage />}><BlogEditor /></Suspense>} />
//             <Route path="resources" element={<Suspense fallback={<LoadingPage />}><AdminResources /></Suspense>} />
//             <Route path="leads" element={<Suspense fallback={<LoadingPage />}><AdminLeads /></Suspense>} />
//             <Route path="subscriptions" element={<Suspense fallback={<LoadingPage />}><AdminSubscriptions /></Suspense>} />
//             <Route path="home-valuations" element={<Suspense fallback={<LoadingPage />}><AdminHomeValuation /></Suspense>} />
//             <Route path="faqs" element={<Suspense fallback={<LoadingPage />}><AdminFAQs /></Suspense>} />
//             <Route path="testimonials" element={<Suspense fallback={<LoadingPage />}><AdminTestimonials /></Suspense>} />
//             <Route path="settings" element={<Suspense fallback={<LoadingPage />}><AdminSettings /></Suspense>} />
//             <Route path="community-list" element={<Suspense fallback={<LoadingPage />}><CommunityList /></Suspense>} />
//             <Route path="community-form" element={<Suspense fallback={<LoadingPage />}><CommunityForm /></Suspense>} />
//             <Route path="community-form/edit/:id" element={<Suspense fallback={<LoadingPage />}><CommunityForm /></Suspense>} />
//             <Route path="socialpost" element={<Suspense fallback={<LoadingPage />}><SocialPostCreator /></Suspense>} />
//             <Route path="createimage" element={<Suspense fallback={<LoadingPage />}><ImageDesigner /></Suspense>} />
//             <Route path="scheduledpost" element={<Suspense fallback={<LoadingPage />}><ScheduledPosts /></Suspense>} />
//           </Route>

//           {/* ================= TRANSACTIONS ================= */}
//           <Route path="/admin/transactions/adminaccount" element={<Suspense fallback={<LoadingPage />}><AdminAccount /></Suspense>} />

//           <Route path="/admin/transactions" element={<Suspense fallback={<LoadingPage />}><TransactionLayout /></Suspense>}>
//             <Route index element={<Suspense fallback={<LoadingPage />}><TransactionsList /></Suspense>} />
//             <Route path="archived" element={<Suspense fallback={<LoadingPage />}><ArchivedTransactions /></Suspense>} />
//             <Route path="create" element={<Suspense fallback={<LoadingPage />}><CreateTransaction /></Suspense>} />
//             <Route path="parties" element={<Suspense fallback={<LoadingPage />}><AddParties /></Suspense>} />
//             <Route path="partypdfdata/:id" element={<PartiesPDFData />} />
//             <Route path="login" element={<Suspense fallback={<LoadingPage />}><TransactionLogin /></Suspense>} />
//             <Route path="register" element={<Suspense fallback={<LoadingPage />}><TransactionRegister /></Suspense>} />
//           </Route>

//           {/* ================= PARTY ================= */}
//           <Route path="/sign-redirect" element={<SignRedirect />} />
//           <Route path="/signature-complete" element={<SignatureComplete />} />
//           <Route path="/party" element={<Suspense fallback={<LoadingPage />}><PartyLayout /></Suspense>}>
//             <Route path="onboarding/:id" element={<Partiesdata />} />
//             <Route path="fintrac/:id" element={<Suspense fallback={<LoadingPage />}><FintracForm /></Suspense>} />
//             <Route path="politically-exposed/:id" element={<Suspense fallback={<LoadingPage />}><PoliticallyExposedForm /></Suspense>} />
//             <Route path="crg/:id" element={<Suspense fallback={<LoadingPage />}><CrgForm /></Suspense>} />
//             <Route path="type/:id" element={<Suspense fallback={<LoadingPage />}><TransactionType /></Suspense>} />
//             <Route path="documents/:id" element={<Suspense fallback={<LoadingPage />}><Documents /></Suspense>} />
//             <Route path="forms/EBRADA/:id" element={<Suspense fallback={<LoadingPage />}><EBRADA /></Suspense>} />
//             <Route path="forms/EBRAA/:id" element={<Suspense fallback={<LoadingPage />}><EBRAA /></Suspense>} />
//             <Route path="forms/EBRATDA/:id" element={<Suspense fallback={<LoadingPage />}><EBRATDA /></Suspense>} />
//             <Route path="forms/RPC/:id" element={<Suspense fallback={<LoadingPage />}><RPC /></Suspense>} />
//             <Route path="forms/SCSAAFA/:id" element={<Suspense fallback={<LoadingPage />}><SCSAAFA /></Suspense>} />
//             <Route path="forms/ESRAA/:id" element={<Suspense fallback={<LoadingPage />}><ESRAA /></Suspense>} />
//             <Route path="forms/IDMMGOL/:id" element={<Suspense fallback={<LoadingPage />}><IDMMGOL /></Suspense>} />
//           </Route>
//         </Routes>
//       </main>

//       {/* ================= FOOTER ================= */}

//       {!isAdminPage && <Subscribe />}
//       {!isAdminPage && <Footer />}
//       {!isAdminPage && <ChatWidget />}
//     </div>
//   );
// }

// /* ================= ROOT APP ================= */

// function App() {
//   return (
//     <Router>
//       <AuthProvider>
//         <ScrollToTop />
//         <AppContent />
//       </AuthProvider>
//     </Router>
//   );
// }

// export default App;
