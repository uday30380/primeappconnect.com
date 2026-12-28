import { AlertTriangle } from 'lucide-react';
import { isFirebaseConfigured } from '../lib/firebase';

export default function FirebaseNotice({ compact = false }) {
  if (isFirebaseConfigured) return null;
  return (
    <div
      className={`rounded border border-warning/40 bg-warning-container/80 text-on-warning-container ${
        compact ? 'p-3 text-body-sm' : 'p-4 text-body-md'
      } flex items-start gap-2.5`}
    >
      <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold">Firebase Environment Setup Required</p>
        <p className="text-body-sm mt-0.5">
          Storefront catalog browsing works immediately. To enable live Auth, Firestore orders, Storage uploads, and Razorpay verification, copy{' '}
          <code className="font-mono bg-white/70 px-1 rounded">.env.example</code> to{' '}
          <code className="font-mono bg-white/70 px-1 rounded">.env.local</code> with your Firebase project keys.
        </p>
      </div>
    </div>
  );
}
