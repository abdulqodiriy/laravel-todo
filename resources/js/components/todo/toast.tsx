import { CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';

type ToastProps = {
    message: string;
    onDismiss: () => void;
};

export function Toast({ message, onDismiss }: ToastProps) {
    useEffect(() => {
        const timeout = window.setTimeout(onDismiss, 3200);
        return () => window.clearTimeout(timeout);
    }, [message, onDismiss]);

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium text-zinc-900 shadow-lg ring-1 ring-zinc-950/10 sm:top-16 sm:bottom-auto dark:bg-zinc-900 dark:text-zinc-100 dark:ring-white/15"
        >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{message}</span>
            <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="ml-1 rounded-md p-0.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10 dark:hover:text-zinc-200"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
