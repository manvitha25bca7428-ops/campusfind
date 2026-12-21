import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />,
    error: <XCircle className="h-5 w-5 shrink-0 text-rose-500" aria-hidden="true" />,
    warning: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />,
    info: <Info className="h-5 w-5 shrink-0 text-indigo-500" aria-hidden="true" />,
  };

  const borderMap = {
    success: 'border-emerald-200 dark:border-emerald-800/70',
    error: 'border-rose-200 dark:border-rose-800/70',
    warning: 'border-amber-200 dark:border-amber-800/70',
    info: 'border-indigo-200 dark:border-indigo-800/70',
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="no-print pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-xs flex-col gap-2 sm:bottom-5 sm:right-5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-white/95 p-3 shadow-card backdrop-blur-md dark:bg-slate-900/95 ${borderMap[toast.type]}`}
          >
            {iconMap[toast.type]}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
