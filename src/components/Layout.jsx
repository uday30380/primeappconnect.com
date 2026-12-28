import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ShoppingCart,
  ShieldCheck,
  User,
  LogIn,
  ChevronRight,
  Phone,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import CartDrawer from './CartDrawer';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'All Services', end: true },
  { to: '/services/website-development', label: 'Websites' },
  { to: '/services/mobile-app-development', label: 'Mobile Apps' },
  { to: '/services/digital-marketing', label: 'Marketing' },
  { to: '/services/video-logo-design', label: 'Video & Logo' },
  { to: '/services/business-registrations', label: 'Registrations' },
];

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, isAdmin } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { settings } = useCatalog();
  const location = useLocation();

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      {/* Top Trust & Utility Bar — Deep Forest Green #20402C */}
      <div className="no-print bg-brand-forest text-brand-cream border-b border-brand-forest-dark">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-brand-orange shrink-0" />
            <p className="truncate font-medium">
              {settings.heroBannerText || 'Udyam Registered – MSME Government of India · Secure Razorpay Payments'}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <Link to="/about" className="text-brand-cream/90 hover:text-white transition-colors text-label-sm">
              About Us
            </Link>
            <Link to="/#faq" className="text-brand-cream/90 hover:text-white transition-colors text-label-sm">
              FAQs
            </Link>
            <Link to="/contact" className="text-brand-cream/90 hover:text-white transition-colors text-label-sm">
              Contact Support
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="px-2 py-0.5 rounded bg-brand-orange text-white text-label-sm hover:bg-brand-orange-dark transition-colors"
              >
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="no-print sticky top-0 z-40 bg-white border-b border-light-outline-variant shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 lg:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-light-outline-variant text-brand-forest hover:bg-brand-cream transition-colors shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" onClick={closeMobile} className="flex items-center gap-2 shrink-0 group">
              <div className="h-10 px-2 py-1 rounded bg-brand-cream border border-light-outline-variant/80 flex items-center overflow-hidden">
                <img
                  src="/assets/logo-horizontal.jpg"
                  alt="PRIMEAPPCONNECT — Your Complete Digital Growth Partner"
                  className="h-8 w-auto object-contain hidden sm:block"
                />
                <div className="flex items-center gap-1.5 sm:hidden">
                  <img
                    src="/assets/logo-mark.jpg"
                    alt="PRIMEAPPCONNECT"
                    className="h-7 w-7 object-contain rounded-sm"
                  />
                  <span className="font-headline font-extrabold text-sm tracking-tight text-brand-forest">
                    PRIME<span className="text-brand-orange">APP</span>CONNECT
                  </span>
                </div>
              </div>
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-2.5 py-2 rounded-sm text-label-md whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-brand-orange-soft text-brand-orange-dark'
                        : 'text-light-on-surface-variant hover:text-brand-forest hover:bg-brand-cream'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-sm border border-light-outline-variant bg-brand-cream-soft text-brand-forest hover:border-brand-forest text-label-md transition-colors"
              >
                <User className="w-4 h-4 text-brand-orange" />
                <span className="max-w-[110px] truncate">{profile?.name || user.displayName || 'My Account'}</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-sm border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Login / Sign Up</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open shopping cart, ${itemCount} items`}
              className="inline-flex items-center gap-2 px-3 h-9 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md transition-colors shrink-0"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-orange text-white font-mono text-label-sm tabular-nums">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-light-outline-variant bg-white px-4 py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-sm text-label-lg flex items-center justify-between ${
                      isActive
                        ? 'bg-brand-orange-soft text-brand-orange-dark'
                        : 'text-light-on-surface hover:bg-brand-cream'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-60" />
                </NavLink>
              ))}
              <div className="border-t border-light-outline-variant my-2 pt-2 flex flex-col gap-1">
                <Link to="/about" onClick={closeMobile} className="px-3 py-2 text-body-md text-light-on-surface-variant hover:bg-brand-cream rounded-sm">
                  About Us
                </Link>
                <Link to="/contact" onClick={closeMobile} className="px-3 py-2 text-body-md text-light-on-surface-variant hover:bg-brand-cream rounded-sm">
                  Contact Us
                </Link>
                <Link to="/cart" onClick={closeMobile} className="px-3 py-2 text-body-md text-light-on-surface-variant hover:bg-brand-cream rounded-sm">
                  Shopping Cart ({itemCount})
                </Link>
                <Link to="/orders" onClick={closeMobile} className="px-3 py-2 text-body-md text-light-on-surface-variant hover:bg-brand-cream rounded-sm">
                  My Orders
                </Link>
                <Link
                  to={user ? '/account' : '/auth'}
                  onClick={closeMobile}
                  className="mt-1 px-3 py-2.5 rounded-sm bg-brand-forest text-white text-center text-label-lg"
                >
                  {user ? 'My Account' : 'Login / Register'}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={closeMobile}
                    className="px-3 py-2.5 rounded-sm bg-brand-orange text-white text-center text-label-lg"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main key={location.pathname} className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Footer — Deep Forest Green #20402C with warm cream ink & orange accents */}
      <footer className="no-print bg-brand-forest text-brand-cream border-t-4 border-brand-orange">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col gap-3">
              <div className="inline-flex bg-brand-cream rounded p-2 w-fit border border-brand-sage/40">
                <img
                  src="/assets/logo-horizontal.jpg"
                  alt="PRIMEAPPCONNECT"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="text-body-sm text-brand-cream/85 leading-relaxed">
                Your Complete Digital Growth Partner. Websites, mobile apps, digital marketing, creative media, and business registrations in one transparent e-commerce marketplace.
              </p>
              <div className="flex flex-col gap-1.5 pt-1 text-body-sm text-brand-cream/90">
                <a href={`mailto:${settings.supportEmail}`} className="inline-flex items-center gap-2 hover:text-brand-orange transition-colors">
                  <Mail className="w-4 h-4 text-brand-orange" />
                  <span>{settings.supportEmail}</span>
                </a>
                <a href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 hover:text-brand-orange transition-colors">
                  <Phone className="w-4 h-4 text-brand-orange" />
                  <span>{settings.supportPhone}</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-brand-orange transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-brand-orange" />
                  <span>WhatsApp Business Desk</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-label-lg text-white">Service Categories</h3>
              <ul className="flex flex-col gap-2 text-body-sm text-brand-cream/85">
                <li><Link to="/services" className="hover:text-brand-orange transition-colors">All Services (36)</Link></li>
                <li><Link to="/services/website-development" className="hover:text-brand-orange transition-colors">Website Development</Link></li>
                <li><Link to="/services/mobile-app-development" className="hover:text-brand-orange transition-colors">Mobile App Development</Link></li>
                <li><Link to="/services/digital-marketing" className="hover:text-brand-orange transition-colors">Digital Marketing</Link></li>
                <li><Link to="/services/video-logo-design" className="hover:text-brand-orange transition-colors">Video Editing &amp; Logo Design</Link></li>
                <li><Link to="/services/business-registrations" className="hover:text-brand-orange transition-colors">Business Registrations</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-label-lg text-white">Customer Portal</h3>
              <ul className="flex flex-col gap-2 text-body-sm text-brand-cream/85">
                <li><Link to="/cart" className="hover:text-brand-orange transition-colors">Shopping Cart</Link></li>
                <li><Link to="/checkout" className="hover:text-brand-orange transition-colors">Checkout</Link></li>
                <li><Link to="/auth" className="hover:text-brand-orange transition-colors">Login &amp; Registration</Link></li>
                <li><Link to="/account" className="hover:text-brand-orange transition-colors">My Account</Link></li>
                <li><Link to="/orders" className="hover:text-brand-orange transition-colors">My Orders &amp; Invoices</Link></li>
                <li><Link to="/admin" className="hover:text-brand-orange transition-colors">Admin Dashboard</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-label-lg text-white">Company &amp; Policies</h3>
              <ul className="flex flex-col gap-2 text-body-sm text-brand-cream/85">
                <li><Link to="/about" className="hover:text-brand-orange transition-colors">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-brand-orange transition-colors">Contact Us</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-brand-orange transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions" className="hover:text-brand-orange transition-colors">Terms &amp; Conditions</Link></li>
                <li><Link to="/refund-policy" className="hover:text-brand-orange transition-colors">Refund &amp; Cancellation Policy</Link></li>
              </ul>
              <div className="mt-2 p-3 rounded bg-brand-forest-dark border border-brand-sage/25 text-body-sm">
                <p className="font-semibold text-white">Udyam Registered – MSME</p>
                <p className="text-brand-cream/75 text-xs mt-0.5">Government of India · Razorpay UPI, Cards &amp; Net Banking</p>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-brand-sage/25 flex flex-col sm:flex-row items-center justify-between gap-3 text-body-sm text-brand-cream/80">
            <p>© {new Date().getFullYear()} {settings.brandName || 'PRIMEAPPCONNECT'}. All rights reserved.</p>
            <p>Secured Payments via Razorpay · Built for Indian Businesses</p>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
