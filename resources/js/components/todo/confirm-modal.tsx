import { AlertTriangle, X } from 'lucide-react';
import { useEffect } from 'react';

type ConfirmModalProps = {
    title: string;
    description: string;
    confirmLabel: string;
    processing: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export function ConfirmModal({
    title,
    description,
    confirmLabel,
    processing,
    onConfirm,
    onClose,
}: ConfirmModalProps) {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
        >
            <div
                className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] dark:bg-zinc-950/75"
                onClick={onClose}
            />

            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-zinc-950/5 dark:bg-zinc-900 dark:ring-white/10">
                <div className="px-6 pt-6 pb-5">
                    <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2
                                id="confirm-modal-title"
                                className="text-base font-semibold text-zinc-950 dark:text-white"
                            >
                                {title}
                            </h2>
                            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                                {description}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close dialog"
                            className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/5 dark:hover:text-zinc-200"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200/80 bg-zinc-50/60 px-6 py-3.5 dark:border-white/10 dark:bg-white/[0.02]">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-zinc-700 shadow-xs ring-1 ring-zinc-950/10 transition hover:bg-zinc-50 dark:bg-white/5 dark:text-zinc-200 dark:ring-white/15 dark:hover:bg-white/10"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? 'Working...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
