import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-4 border-brand-cream border-t-brand-orange animate-spin" />
          <p className="text-body-sm text-light-on-surface-variant">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center flex flex-col gap-4">
        <h1 className="font-headline text-headline-md text-brand-forest">Admin Access Required</h1>
        <p className="text-body-md text-light-on-surface-variant">
          Your account (<span className="font-mono">{user.email}</span>) does not have administrator privileges. Set custom claim{' '}
          <code className="font-mono bg-brand-cream px-1 rounded">admin: true</code> or Firestore{' '}
          <code className="font-mono bg-brand-cream px-1 rounded">users/{'{uid}'}.role = &quot;admin&quot;</code> to access this console.
        </p>
      </div>
    );
  }

  return children;
}
