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
  { to: '/services', label: 'Services', end: true },
  { to: '/services/website-development', label: 'Web' },
  { to: '/services/mobile-app-development', label: 'Apps' },
  { to: '/services/digital-marketing', label: 'Marketing' },
  { to: '/services/video-logo-design', label: 'Creative' },
  { to: '/services/business-registrations', label: 'Legal' },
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
      {/* Slim Trust Bar */}
      <div className="no-print bg-brand-forest text-brand-cream border-b border-brand-forest-dark">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-1.5 flex items-center justify-between gap-2 text-body-sm">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-orange shrink-0" />
            <p className="truncate font-medium">Udyam MSME · Razorpay Secured</p>
          </div>
          <div className="hidden md:flex items-center gap-5 shrink-0 text-label-sm">
            <Link to="/about" className="text-brand-cream/85 hover:text-white">About</Link>
            <Link to="/contact" className="text-brand-cream/85 hover:text-white">Support</Link>
            {isAdmin && (
              <Link to="/admin" className="px-2 py-0.5 rounded bg-brand-orange text-white hover:bg-brand-orange-dark">
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Minimal Sticky Header */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-light-outline-variant shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-light-outline-variant text-brand-forest hover:bg-brand-cream shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" onClick={closeMobile} className="shrink-0">
              <div className="h-10 px-2 py-1 rounded bg-brand-cream border border-light-outline-variant/80 flex items-center overflow-hidden">
                <img
                  src="/assets/logo-horizontal.jpg"
                  alt="PRIMEAPPCONNECT"
                  className="h-8 w-auto object-contain hidden sm:block"
                />
                <div className="flex items-center gap-1.5 sm:hidden">
                  <img src="/assets/logo-mark.jpg" alt="PRIMEAPPCONNECT" className="h-7 w-7 object-contain rounded-sm" />
                  <span className="font-headline font-extrabold text-sm tracking-tight text-brand-forest">
                    PRIME<span className="text-brand-orange">APP</span>
                  </span>
                </div>
              </div>
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-full text-label-md whitespace-nowrap transition-colors ${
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
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-full border border-light-outline-variant bg-brand-cream-soft text-brand-forest hover:border-brand-forest text-label-md"
              >
                <User className="w-4 h-4 text-brand-orange" />
                <span className="max-w-[100px] truncate">{profile?.name || user.displayName || 'Account'}</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-full border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Cart, ${itemCount} items`}
              className="inline-flex items-center gap-2 px-3.5 h-9 rounded-full bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-orange text-white font-mono text-label-sm tabular-nums">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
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
                      isActive ? 'bg-brand-orange-soft text-brand-orange-dark' : 'hover:bg-brand-cream'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </NavLink>
              ))}
              <div className="border-t border-light-outline-variant my-2 pt-2 flex flex-col gap-1.5">
                <Link to="/about" onClick={closeMobile} className="px-3 py-2 text-body-md hover:bg-brand-cream rounded-sm">About</Link>
                <Link to="/contact" onClick={closeMobile} className="px-3 py-2 text-body-md hover:bg-brand-cream rounded-sm">Contact</Link>
                <Link to="/orders" onClick={closeMobile} className="px-3 py-2 text-body-md hover:bg-brand-cream rounded-sm">My Orders</Link>
                <Link
                  to={user ? '/account' : '/auth'}
                  onClick={closeMobile}
                  className="mt-1 px-3 py-2.5 rounded-sm bg-brand-forest text-white text-center text-label-lg"
                >
                  {user ? 'My Account' : 'Login / Register'}
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={closeMobile} className="px-3 py-2.5 rounded-sm bg-brand-orange text-white text-center text-label-lg">
                    Admin
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main key={location.pathname} className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="no-print bg-brand-forest text-brand-cream border-t-4 border-brand-orange">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="col-span-2 lg:col-span-1 flex flex-col gap-3">
              <div className="inline-flex bg-brand-cream rounded p-2 w-fit">
                <img src="/assets/logo-horizontal.jpg" alt="PRIMEAPPCONNECT" className="h-8 w-auto object-contain" />
              </div>
              <div className="flex flex-col gap-1.5 text-body-sm text-brand-cream/85">
                <a href={`mailto:${settings.supportEmail}`} className="inline-flex items-center gap-2 hover:text-brand-orange">
                  <Mail className="w-3.5 h-3.5 text-brand-orange" />
                  <span>{settings.supportEmail}</span>
                </a>
                <a href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 hover:text-brand-orange">
                  <Phone className="w-3.5 h-3.5 text-brand-orange" />
                  <span>{settings.supportPhone}</span>
                </a>
                <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-brand-orange">
                  <MessageCircle className="w-3.5 h-3.5 text-brand-orange" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-headline text-label-lg text-white">Services</h3>
              <ul className="flex flex-col gap-1.5 text-body-sm text-brand-cream/80">
                <li><Link to="/services" className="hover:text-brand-orange">All (36)</Link></li>
                <li><Link to="/services/website-development" className="hover:text-brand-orange">Websites</Link></li>
                <li><Link to="/services/mobile-app-development" className="hover:text-brand-orange">Mobile Apps</Link></li>
                <li><Link to="/services/digital-marketing" className="hover:text-brand-orange">Marketing</Link></li>
                <li><Link to="/services/video-logo-design" className="hover:text-brand-orange">Video &amp; Logo</Link></li>
                <li><Link to="/services/business-registrations" className="hover:text-brand-orange">Registrations</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-headline text-label-lg text-white">Account</h3>
              <ul className="flex flex-col gap-1.5 text-body-sm text-brand-cream/80">
                <li><Link to="/cart" className="hover:text-brand-orange">Cart</Link></li>
                <li><Link to="/checkout" className="hover:text-brand-orange">Checkout</Link></li>
                <li><Link to="/orders" className="hover:text-brand-orange">My Orders</Link></li>
                <li><Link to="/account" className="hover:text-brand-orange">Profile</Link></li>
                <li><Link to="/admin" className="hover:text-brand-orange">Admin</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-headline text-label-lg text-white">Legal</h3>
              <ul className="flex flex-col gap-1.5 text-body-sm text-brand-cream/80">
                <li><Link to="/about" className="hover:text-brand-orange">About</Link></li>
                <li><Link to="/contact" className="hover:text-brand-orange">Contact</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-brand-orange">Privacy</Link></li>
                <li><Link to="/terms-and-conditions" className="hover:text-brand-orange">Terms</Link></li>
                <li><Link to="/refund-policy" className="hover:text-brand-orange">Refunds</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-brand-sage/25 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-brand-cream/75">
            <p>© {new Date().getFullYear()} PRIMEAPPCONNECT</p>
            <p>Udyam MSME · Razorpay Verified</p>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
