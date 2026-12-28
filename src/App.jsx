import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AllServicesPage from './pages/AllServicesPage';
import CategoryPage from './pages/CategoryPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AuthPage from './pages/AuthPage';
import MyAccountPage from './pages/MyAccountPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import { PrivacyPolicyPage, TermsConditionsPage, RefundPolicyPage } from './pages/LegalPages';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center flex flex-col items-center gap-4">
      <span className="font-mono text-headline-lg text-brand-orange">404</span>
      <h1 className="font-headline text-headline-md text-brand-forest">Page Not Found</h1>
      <p className="text-body-md text-light-on-surface-variant">
        The page you are looking for does not exist or has moved.
      </p>
      <Link to="/" className="px-5 py-2.5 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark">
        Return to Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
            <ScrollManager />
            <Layout>
              <Routes>
                {/* 1. Home */}
                <Route path="/" element={<HomePage />} />
                {/* 2. All Services */}
                <Route path="/services" element={<AllServicesPage />} />
                {/* 3–7. Five Service Categories */}
                <Route
                  path="/services/website-development"
                  element={<CategoryPage categoryId="website-development" />}
                />
                <Route
                  path="/services/mobile-app-development"
                  element={<CategoryPage categoryId="mobile-app-development" />}
                />
                <Route
                  path="/services/digital-marketing"
                  element={<CategoryPage categoryId="digital-marketing" />}
                />
                <Route
                  path="/services/video-logo-design"
                  element={<CategoryPage categoryId="video-logo-design" />}
                />
                <Route
                  path="/services/business-registrations"
                  element={<CategoryPage categoryId="business-registrations" />}
                />
                {/* 8–9. About & Contact */}
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                {/* 10–11. Shopping Cart & Checkout */}
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                {/* 12. Login & Registration */}
                <Route path="/auth" element={<AuthPage defaultMode="login" />} />
                <Route path="/login" element={<Navigate to="/auth" replace />} />
                <Route path="/register" element={<AuthPage defaultMode="register" />} />
                {/* 13–14. Customer Dashboard */}
                <Route
                  path="/account"
                  element={
                    <ProtectedRoute>
                      <MyAccountPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <MyOrdersPage />
                    </ProtectedRoute>
                  }
                />
                {/* 15. Order Success */}
                <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
                {/* 16–18. Legal Policies */}
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
                <Route path="/refund-policy" element={<RefundPolicyPage />} />
                {/* 19. Admin Dashboard */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
