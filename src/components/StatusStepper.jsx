import { CheckCircle2 } from 'lucide-react';
import { ORDER_STATUSES } from '../data/catalog';

export default function StatusStepper({ currentStatus }) {
  const activeIdx = Math.max(0, ORDER_STATUSES.indexOf(currentStatus));

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
      {ORDER_STATUSES.map((status, idx) => {
        const done = idx < activeIdx || (status === 'Delivered' && currentStatus === 'Delivered');
        const active = idx === activeIdx && currentStatus !== 'Delivered';
        return (
          <div
            key={status}
            className={`px-2 py-2.5 rounded-sm border text-center text-label-sm flex flex-col items-center justify-center gap-1 ${
              done
                ? 'bg-success-container border-success/30 text-on-success-container'
                : active
                  ? 'bg-brand-orange-soft border-brand-orange text-brand-orange-dark'
                  : 'bg-brand-cream-soft border-light-outline-variant text-light-on-surface-variant'
            }`}
          >
            <div className="flex items-center gap-1">
              {done && <CheckCircle2 className="w-3.5 h-3.5" />}
              <span className="font-mono text-[11px]">{idx + 1}.</span>
            </div>
            <span className="leading-tight">{status}</span>
          </div>
        );
      })}
    </div>
  );
}
