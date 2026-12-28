import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail, Lock, User, Phone, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FirebaseNotice from '../components/FirebaseNotice';

export default function AuthPage({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode); // 'login' | 'register' | 'reset'
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const { loginWithEmail, registerWithEmail, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(form.email, form.password);
        navigate(redirectTo, { replace: true });
      } else if (mode === 'register') {
        if (form.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await registerWithEmail(form);
        navigate(redirectTo, { replace: true });
      } else {
        await resetPassword(form.email);
        setInfo('Password reset link sent to your email.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md w-full mx-auto px-4 py-12 flex flex-col gap-5">
      <FirebaseNotice compact />

      <div className="bg-white border border-light-outline-variant rounded-lg p-6 lg:p-8 shadow-sm flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <img src="/assets/logo-mark.jpg" alt="PRIMEAPPCONNECT" className="w-12 h-12 rounded-md object-contain bg-brand-cream p-1 border border-light-outline-variant" />
          <h1 className="font-headline text-headline-md text-brand-forest">
            {mode === 'login'
              ? 'Customer Sign In'
              : mode === 'register'
                ? 'Create Your Account'
                : 'Reset Password'}
          </h1>
          <p className="text-body-sm text-light-on-surface-variant">
            Access your orders, download invoices, and submit project requirements.
          </p>
        </div>

        {mode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-sm bg-brand-cream border border-light-outline-variant">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-sm text-label-md transition-colors ${
                mode === 'login' ? 'bg-brand-forest text-white' : 'text-light-on-surface-variant'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-sm text-label-md transition-colors ${
                mode === 'register' ? 'bg-brand-forest text-white' : 'text-light-on-surface-variant'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === 'register' && (
            <>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Full Name *</span>
                <div className="relative">
                  <User className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Sharma"
                    className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Business Name (Optional)</span>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Sharma Enterprises"
                    className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Mobile Number *</span>
                <div className="relative">
                  <Phone className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </label>
            </>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-brand-forest">Email Address *</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.in"
                className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
              />
            </div>
          </label>

          {mode !== 'reset' && (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">Password *</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === 'register' ? 'Minimum 6 characters' : '••••••••'}
                  className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </div>
            </label>
          )}

          {error && (
            <div className="p-2.5 rounded-sm bg-light-error-container text-light-error text-body-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="p-2.5 rounded-sm bg-success-container text-on-success-container text-body-sm flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 w-full py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg disabled:opacity-60"
          >
            {busy
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        {mode !== 'reset' && (
          <>
            <div className="relative text-center text-xs text-light-on-surface-variant">
              <div className="border-t border-light-outline-variant" />
              <span className="bg-white px-2 -mt-2 inline-block">OR</span>
            </div>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="w-full py-2.5 rounded-sm border border-light-outline-variant bg-white hover:bg-brand-cream text-brand-forest text-label-md transition-colors"
            >
              Continue with Google
            </button>
          </>
        )}

        <div className="border-t border-light-outline-variant pt-4 flex items-center justify-between text-body-sm">
          {mode === 'login' ? (
            <button type="button" onClick={() => setMode('reset')} className="text-brand-orange-dark hover:underline">
              Forgot password?
            </button>
          ) : (
            <button type="button" onClick={() => setMode('login')} className="text-brand-orange-dark hover:underline">
              Back to Sign In
            </button>
          )}
          <Link to="/admin" className="text-brand-forest hover:underline font-medium">
            Admin Portal →
          </Link>
        </div>
      </div>
    </div>
  );
}
