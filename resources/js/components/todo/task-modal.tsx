import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import { type FormEvent, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { Todo, TodoPriority } from '@/types';

type TaskModalProps = {
    todo: Todo | null;
    onClose: () => void;
};

const priorityOptions: { value: TodoPriority; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
];

export function TaskModal({ todo, onClose }: TaskModalProps) {
    const isEditing = todo !== null;

    const { data, setData, post, patch, processing, errors } = useForm({
        title: todo?.title ?? '',
        description: todo?.description ?? '',
        priority: (todo?.priority ?? 'medium') as TodoPriority,
        due_date: todo?.due_date ?? '',
        is_completed: todo?.is_completed ?? false,
    });

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isEditing) {
            patch(`/todos/${todo.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
            return;
        }

        post('/todos', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
        >
            <div
                className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] transition-opacity dark:bg-zinc-950/75"
                onClick={onClose}
            />

            <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-zinc-950/5 dark:bg-zinc-900 dark:ring-white/10">
                <div className="flex items-center justify-between border-b border-zinc-200/80 px-6 py-4 dark:border-white/10">
                    <div>
                        <h2
                            id="task-modal-title"
                            className="text-base font-semibold text-zinc-950 dark:text-white"
                        >
                            {isEditing ? 'Edit task' : 'Create task'}
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            {isEditing
                                ? 'Update task details, priority, or schedule.'
                                : 'Add a new task to your workspace.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/5 dark:hover:text-zinc-200"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 px-6 py-5">
                        <div>
                            <label
                                htmlFor="todo-title"
                                className="mb-1.5 block text-sm font-medium text-zinc-950 dark:text-white"
                            >
                                Title
                                <span className="ml-0.5 text-rose-600">*</span>
                            </label>
                            <input
                                id="todo-title"
                                type="text"
                                required
                                autoFocus
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder="e.g., Ship production PostgreSQL backup"
                                className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-zinc-950 shadow-xs ring-1 ring-zinc-950/10 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-white dark:ring-white/15 dark:placeholder:text-zinc-500 dark:focus:ring-amber-500"
                            />
                            {errors.title && (
                                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="todo-description"
                                className="mb-1.5 block text-sm font-medium text-zinc-950 dark:text-white"
                            >
                                Notes
                            </label>
                            <textarea
                                id="todo-description"
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Optional details or context..."
                                className="block w-full resize-none rounded-lg border-0 bg-white px-3 py-2 text-sm text-zinc-950 shadow-xs ring-1 ring-zinc-950/10 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-white dark:ring-white/15 dark:placeholder:text-zinc-500 dark:focus:ring-amber-500"
                            />
                            {errors.description && (
                                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <span className="mb-1.5 block text-sm font-medium text-zinc-950 dark:text-white">
                                    Priority
                                </span>
                                <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100/80 p-1 ring-1 ring-zinc-950/5 dark:bg-white/5 dark:ring-white/10">
                                    {priorityOptions.map((option) => {
                                        const active =
                                            data.priority === option.value;

                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'priority',
                                                        option.value,
                                                    )
                                                }
                                                className={cn(
                                                    'rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                                                    active
                                                        ? 'bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-950/5 dark:bg-zinc-800 dark:text-white dark:ring-white/10'
                                                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white',
                                                )}
                                            >
                                                {option.label}
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.priority && (
                                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                                        {errors.priority}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="todo-due-date"
                                    className="mb-1.5 block text-sm font-medium text-zinc-950 dark:text-white"
                                >
                                    Due date
                                </label>
                                <input
                                    id="todo-due-date"
                                    type="date"
                                    value={data.due_date}
                                    onChange={(e) =>
                                        setData('due_date', e.target.value)
                                    }
                                    className="block w-full rounded-lg border-0 bg-white px-3 py-1.5 text-sm text-zinc-950 shadow-xs ring-1 ring-zinc-950/10 transition focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-white dark:ring-white/15 dark:focus:ring-amber-500"
                                />
                                {errors.due_date && (
                                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                                        {errors.due_date}
                                    </p>
                                )}
                            </div>
                        </div>

                        {isEditing && (
                            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                <input
                                    type="checkbox"
                                    checked={data.is_completed}
                                    onChange={(e) =>
                                        setData(
                                            'is_completed',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded border-zinc-300 text-amber-600 accent-amber-600 focus:ring-amber-600"
                                />
                                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                    Mark as completed
                                </span>
                            </label>
                        )}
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
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing
                                ? 'Saving...'
                                : isEditing
                                  ? 'Save changes'
                                  : 'Create task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
