import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Calendar,
    Check,
    CheckSquare,
    ChevronRight,
    ClipboardList,
    Moon,
    Pencil,
    Plus,
    Search,
    Sun,
    Trash2,
    X,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ConfirmModal } from '@/components/todo/confirm-modal';
import { PriorityBadge } from '@/components/todo/priority-badge';
import { TaskModal } from '@/components/todo/task-modal';
import { Toast } from '@/components/todo/toast';
import { cn } from '@/lib/utils';
import type {
    Todo,
    TodoCounts,
    TodoFilters,
    TodoPriority,
    TodoStatusFilter,
} from '@/types';

type TodosPageProps = {
    todos: Todo[];
    counts: TodoCounts;
    filters: TodoFilters;
};

type ConfirmState =
    | { type: 'delete'; todo: Todo }
    | { type: 'clear-completed' }
    | null;

function formatDueDate(
    dueDate: string | null,
    isCompleted: boolean,
): { label: string; tone: 'overdue' | 'today' | 'default' } | null {
    if (!dueDate) {
        return null;
    }

    const parts = dueDate.split('-').map(Number);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    if (
        year === undefined ||
        month === undefined ||
        day === undefined ||
        Number.isNaN(year) ||
        Number.isNaN(month) ||
        Number.isNaN(day)
    ) {
        return null;
    }

    const target = new Date(year, month - 1, day);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round(
        (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    const formatted = target.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });

    if (!isCompleted && diffDays < 0) {
        return { label: `Overdue · ${formatted}`, tone: 'overdue' };
    }

    if (diffDays === 0) {
        return { label: 'Today', tone: isCompleted ? 'default' : 'today' };
    }

    if (diffDays === 1) {
        return { label: 'Tomorrow', tone: 'default' };
    }

    return { label: formatted, tone: 'default' };
}

export default function TodosIndex({ todos, counts, filters }: TodosPageProps) {
    const { props } = usePage();
    const flashSuccess = props.flash?.success ?? null;

    const [darkMode, setDarkMode] = useState<boolean>(() => {
        if (typeof document === 'undefined') {
            return false;
        }
        return document.documentElement.classList.contains('dark');
    });

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [confirmState, setConfirmState] = useState<ConfirmState>(null);
    const [confirmProcessing, setConfirmProcessing] = useState(false);
    const [togglingId, setTogglingId] = useState<number | null>(null);
    const [searchInput, setSearchInput] = useState(filters.search);
    const [dismissedToast, setDismissedToast] = useState<string | null>(null);

    const searchTimerRef = useRef<number | null>(null);

    const quickAdd = useForm<{ title: string; priority: TodoPriority }>({
        title: '',
        priority: 'medium',
    });

    const visibleToast =
        flashSuccess && flashSuccess !== dismissedToast ? flashSuccess : null;

    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    useEffect(() => {
        setDismissedToast(null);
    }, [flashSuccess]);

    useEffect(() => {
        return () => {
            if (searchTimerRef.current !== null) {
                window.clearTimeout(searchTimerRef.current);
            }
        };
    }, []);

    const toggleTheme = () => {
        const next = !darkMode;
        setDarkMode(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('tasks-theme', next ? 'dark' : 'light');
    };

    const navigateWithFilters = (next: Partial<TodoFilters>) => {
        const merged: TodoFilters = {
            status: next.status ?? filters.status,
            priority: next.priority ?? filters.priority,
            search: next.search ?? searchInput,
        };

        const query: Record<string, string> = {};
        if (merged.status !== 'all') {
            query.status = merged.status;
        }
        if (merged.priority !== 'all') {
            query.priority = merged.priority;
        }
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }

        router.get('/', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearchChange = (value: string) => {
        setSearchInput(value);

        if (searchTimerRef.current !== null) {
            window.clearTimeout(searchTimerRef.current);
        }

        searchTimerRef.current = window.setTimeout(() => {
            navigateWithFilters({ search: value });
        }, 220);
    };

    const handleQuickAdd = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (quickAdd.data.title.trim() === '') {
            return;
        }

        quickAdd.post('/todos', {
            preserveScroll: true,
            onSuccess: () => {
                quickAdd.reset('title');
            },
        });
    };

    const handleToggleTodo = (todo: Todo) => {
        setTogglingId(todo.id);
        router.patch(
            `/todos/${todo.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingId(null),
            },
        );
    };

    const handleConfirmAction = () => {
        if (!confirmState) {
            return;
        }

        setConfirmProcessing(true);

        if (confirmState.type === 'delete') {
            router.delete(`/todos/${confirmState.todo.id}`, {
                preserveScroll: true,
                onFinish: () => {
                    setConfirmProcessing(false);
                    setConfirmState(null);
                },
            });
            return;
        }

        router.delete('/todos/completed', {
            preserveScroll: true,
            onFinish: () => {
                setConfirmProcessing(false);
                setConfirmState(null);
            },
        });
    };

    const openCreateModal = () => {
        setEditingTodo(null);
        setModalOpen(true);
    };

    const openEditModal = (todo: Todo) => {
        setEditingTodo(todo);
        setModalOpen(true);
    };

    const completionRate =
        counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

    const hasActiveFilters =
        filters.status !== 'all' ||
        filters.priority !== 'all' ||
        filters.search !== '';

    const statusTabs: {
        value: TodoStatusFilter;
        label: string;
        count: number;
    }[] = [
        { value: 'all', label: 'All', count: counts.all },
        { value: 'open', label: 'Open', count: counts.open },
        { value: 'completed', label: 'Completed', count: counts.completed },
    ];

    return (
        <>
            <Head title="Tasks" />

            <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
                {/* Slim Filament-style Topbar */}
                <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 backdrop-blur-xs dark:border-white/10 dark:bg-zinc-900/95">
                    <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white shadow-xs">
                                <CheckSquare className="h-4 w-4 stroke-[2.25]" />
                            </span>
                            <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-white">
                                Tasks
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="hidden items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 ring-1 ring-zinc-950/5 sm:inline-flex dark:bg-white/5 dark:text-zinc-400 dark:ring-white/10">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                PostgreSQL
                            </span>

                            <button
                                type="button"
                                onClick={toggleTheme}
                                aria-label={
                                    darkMode
                                        ? 'Switch to light mode'
                                        : 'Switch to dark mode'
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                            >
                                {darkMode ? (
                                    <Sun className="h-4 w-4" />
                                ) : (
                                    <Moon className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
                    {/* Page Header */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <nav
                                aria-label="Breadcrumb"
                                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400"
                            >
                                <span>Workspace</span>
                                <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                                <span className="text-zinc-700 dark:text-zinc-200">
                                    Tasks
                                </span>
                            </nav>
                            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                                Tasks
                            </h1>
                        </div>

                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                        >
                            <Plus className="h-4 w-4 stroke-[2.25]" />
                            New task
                        </button>
                    </div>

                    {/* Filament Stats Overview */}
                    <section
                        aria-label="Task summary"
                        className="mb-6 grid grid-cols-3 gap-3 sm:gap-4"
                    >
                        <div className="rounded-xl bg-white p-4 shadow-xs ring-1 ring-zinc-950/5 sm:px-5 sm:py-4 dark:bg-zinc-900 dark:ring-white/10">
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                Total tasks
                            </p>
                            <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                                {counts.all}
                            </p>
                        </div>

                        <div className="rounded-xl bg-white p-4 shadow-xs ring-1 ring-zinc-950/5 sm:px-5 sm:py-4 dark:bg-zinc-900 dark:ring-white/10">
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                Open
                            </p>
                            <p className="mt-1 text-2xl font-semibold tracking-tight text-amber-600 tabular-nums dark:text-amber-400">
                                {counts.open}
                            </p>
                        </div>

                        <div className="rounded-xl bg-white p-4 shadow-xs ring-1 ring-zinc-950/5 sm:px-5 sm:py-4 dark:bg-zinc-900 dark:ring-white/10">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                    Completed
                                </p>
                                <span className="hidden rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-600/15 ring-inset sm:inline-block dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
                                    {completionRate}%
                                </span>
                            </div>
                            <p className="mt-1 text-2xl font-semibold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
                                {counts.completed}
                            </p>
                        </div>
                    </section>

                    {/* Quick Add Bar */}
                    <form
                        onSubmit={handleQuickAdd}
                        className="mb-6 rounded-xl bg-white p-2 shadow-xs ring-1 ring-zinc-950/5 focus-within:ring-2 focus-within:ring-amber-600 dark:bg-zinc-900 dark:ring-white/10 dark:focus-within:ring-amber-500"
                    >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <div className="flex flex-1 items-center gap-2.5 px-2.5 py-1">
                                <Plus className="h-4 w-4 shrink-0 text-zinc-400" />
                                <input
                                    type="text"
                                    value={quickAdd.data.title}
                                    onChange={(e) =>
                                        quickAdd.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Quick add a task and press Enter..."
                                    aria-label="Quick add task title"
                                    className="w-full border-0 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-zinc-500"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-2 sm:border-t-0 sm:pt-0 dark:border-white/5">
                                <select
                                    aria-label="Quick add priority"
                                    value={quickAdd.data.priority}
                                    onChange={(e) =>
                                        quickAdd.setData(
                                            'priority',
                                            e.target.value as TodoPriority,
                                        )
                                    }
                                    className="rounded-lg border-0 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 ring-1 ring-zinc-950/10 transition focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>

                                <button
                                    type="submit"
                                    disabled={
                                        quickAdd.processing ||
                                        quickAdd.data.title.trim() === ''
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-600 dark:hover:bg-amber-500"
                                >
                                    Add
                                </button>
                            </div>
                        </div>
                        {quickAdd.errors.title && (
                            <p className="px-3 pt-1 pb-1 text-xs text-rose-600 dark:text-rose-400">
                                {quickAdd.errors.title}
                            </p>
                        )}
                    </form>

                    {/* Filament Table Container */}
                    <section className="overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-zinc-950/5 dark:bg-zinc-900 dark:ring-white/10">
                        {/* Table Toolbar */}
                        <div className="flex flex-col gap-3 border-b border-zinc-200/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                            {/* Segmented Filter Tabs */}
                            <div
                                role="tablist"
                                aria-label="Filter by status"
                                className="inline-flex w-fit items-center gap-1 rounded-lg bg-zinc-100/80 p-1 ring-1 ring-zinc-950/5 dark:bg-white/5 dark:ring-white/10"
                            >
                                {statusTabs.map((tab) => {
                                    const active = filters.status === tab.value;

                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() =>
                                                navigateWithFilters({
                                                    status: tab.value,
                                                })
                                            }
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition',
                                                active
                                                    ? 'bg-white text-amber-600 shadow-xs ring-1 ring-zinc-950/5 dark:bg-zinc-800 dark:text-amber-400 dark:ring-white/10'
                                                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white',
                                            )}
                                        >
                                            <span>{tab.label}</span>
                                            <span
                                                className={cn(
                                                    'rounded px-1.5 py-0.25 text-[11px] tabular-nums',
                                                    active
                                                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                                                        : 'bg-zinc-200/70 text-zinc-600 dark:bg-white/10 dark:text-zinc-400',
                                                )}
                                            >
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Search + Priority Filter */}
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="relative flex-1 sm:w-52 sm:flex-initial">
                                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                                    <input
                                        type="text"
                                        value={searchInput}
                                        onChange={(e) =>
                                            handleSearchChange(e.target.value)
                                        }
                                        placeholder="Search tasks..."
                                        aria-label="Search tasks"
                                        className="block w-full rounded-lg border-0 bg-white py-1.5 pr-7 pl-8 text-xs text-zinc-950 shadow-xs ring-1 ring-zinc-950/10 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-white dark:ring-white/15 dark:placeholder:text-zinc-500 dark:focus:ring-amber-500"
                                    />
                                    {searchInput !== '' && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSearchChange('')
                                            }
                                            aria-label="Clear search"
                                            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    )}
                                </div>

                                <select
                                    aria-label="Filter by priority"
                                    value={filters.priority}
                                    onChange={(e) =>
                                        navigateWithFilters({
                                            priority: e.target.value as
                                                | 'all'
                                                | TodoPriority,
                                        })
                                    }
                                    className="rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-xs ring-1 ring-zinc-950/10 transition focus:ring-2 focus:ring-amber-600 focus:outline-none dark:bg-white/5 dark:text-zinc-200 dark:ring-white/15 dark:focus:ring-amber-500"
                                >
                                    <option value="all">All priorities</option>
                                    <option value="high">High priority</option>
                                    <option value="medium">
                                        Medium priority
                                    </option>
                                    <option value="low">Low priority</option>
                                </select>

                                {counts.completed > 0 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setConfirmState({
                                                type: 'clear-completed',
                                            })
                                        }
                                        className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                    >
                                        Clear completed
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Task Rows or Empty State */}
                        {todos.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 dark:bg-white/5 dark:text-zinc-500">
                                    <ClipboardList className="h-5 w-5" />
                                </div>
                                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                                    {hasActiveFilters
                                        ? 'No matching tasks'
                                        : 'No tasks yet'}
                                </h2>
                                <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
                                    {hasActiveFilters
                                        ? 'Try adjusting your search or filter criteria.'
                                        : 'Create your first task using the quick bar above or the New task button.'}
                                </p>
                                {hasActiveFilters ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchInput('');
                                            navigateWithFilters({
                                                status: 'all',
                                                priority: 'all',
                                                search: '',
                                            });
                                        }}
                                        className="mt-4 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-xs ring-1 ring-zinc-950/10 transition hover:bg-zinc-50 dark:bg-white/5 dark:text-zinc-200 dark:ring-white/15 dark:hover:bg-white/10"
                                    >
                                        Reset filters
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={openCreateModal}
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-500"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        New task
                                    </button>
                                )}
                            </div>
                        ) : (
                            <ul className="divide-y divide-zinc-200/75 dark:divide-white/5">
                                {todos.map((todo) => {
                                    const due = formatDueDate(
                                        todo.due_date,
                                        todo.is_completed,
                                    );
                                    const isToggling = togglingId === todo.id;

                                    return (
                                        <li
                                            key={todo.id}
                                            className="group flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-zinc-50/80 sm:items-center sm:px-5 dark:hover:bg-white/[0.03]"
                                        >
                                            {/* Completion Checkbox */}
                                            <button
                                                type="button"
                                                disabled={isToggling}
                                                onClick={() =>
                                                    handleToggleTodo(todo)
                                                }
                                                aria-label={
                                                    todo.is_completed
                                                        ? `Mark "${todo.title}" as open`
                                                        : `Mark "${todo.title}" as completed`
                                                }
                                                aria-pressed={todo.is_completed}
                                                className={cn(
                                                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition sm:mt-0',
                                                    todo.is_completed
                                                        ? 'border-amber-600 bg-amber-600 text-white shadow-xs dark:border-amber-500 dark:bg-amber-500'
                                                        : 'border-zinc-300 bg-white text-transparent hover:border-amber-500 dark:border-zinc-700 dark:bg-white/5 dark:hover:border-amber-400',
                                                    isToggling && 'opacity-50',
                                                )}
                                            >
                                                <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                                            </button>

                                            {/* Title + Optional Description */}
                                            <div className="min-w-0 flex-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(todo)
                                                    }
                                                    className="block max-w-full text-left"
                                                >
                                                    <p
                                                        className={cn(
                                                            'truncate text-sm font-medium transition',
                                                            todo.is_completed
                                                                ? 'text-zinc-400 line-through dark:text-zinc-500'
                                                                : 'text-zinc-950 group-hover:text-amber-700 dark:text-zinc-100 dark:group-hover:text-amber-400',
                                                        )}
                                                    >
                                                        {todo.title}
                                                    </p>
                                                    {todo.description && (
                                                        <p
                                                            className={cn(
                                                                'mt-0.5 line-clamp-1 text-xs',
                                                                todo.is_completed
                                                                    ? 'text-zinc-400/80 dark:text-zinc-600'
                                                                    : 'text-zinc-500 dark:text-zinc-400',
                                                            )}
                                                        >
                                                            {todo.description}
                                                        </p>
                                                    )}
                                                </button>

                                                {/* Mobile Meta Row */}
                                                <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                                                    <PriorityBadge
                                                        priority={todo.priority}
                                                    />
                                                    {due && (
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1 text-xs',
                                                                due.tone ===
                                                                    'overdue' &&
                                                                    'font-medium text-rose-600 dark:text-rose-400',
                                                                due.tone ===
                                                                    'today' &&
                                                                    'font-medium text-amber-600 dark:text-amber-400',
                                                                due.tone ===
                                                                    'default' &&
                                                                    'text-zinc-500 dark:text-zinc-400',
                                                            )}
                                                        >
                                                            <Calendar className="h-3 w-3" />
                                                            {due.label}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Desktop Meta */}
                                            <div className="hidden shrink-0 items-center gap-3 sm:flex">
                                                {due && (
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center gap-1 text-xs tabular-nums',
                                                            due.tone ===
                                                                'overdue' &&
                                                                'font-medium text-rose-600 dark:text-rose-400',
                                                            due.tone ===
                                                                'today' &&
                                                                'font-medium text-amber-600 dark:text-amber-400',
                                                            due.tone ===
                                                                'default' &&
                                                                'text-zinc-500 dark:text-zinc-400',
                                                        )}
                                                    >
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {due.label}
                                                    </span>
                                                )}
                                                <PriorityBadge
                                                    priority={todo.priority}
                                                />
                                            </div>

                                            {/* Row Actions */}
                                            <div className="flex shrink-0 items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(todo)
                                                    }
                                                    aria-label={`Edit "${todo.title}"`}
                                                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-amber-600 dark:text-zinc-500 dark:hover:bg-white/10 dark:hover:text-amber-400"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmState({
                                                            type: 'delete',
                                                            todo,
                                                        })
                                                    }
                                                    aria-label={`Delete "${todo.title}"`}
                                                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {/* Subtle Table Footer */}
                        {todos.length > 0 && (
                            <div className="flex items-center justify-between border-t border-zinc-200/80 bg-zinc-50/50 px-4 py-2.5 text-xs text-zinc-500 sm:px-5 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-400">
                                <span>
                                    Showing{' '}
                                    <span className="font-medium text-zinc-700 tabular-nums dark:text-zinc-200">
                                        {todos.length}
                                    </span>{' '}
                                    {todos.length === 1 ? 'task' : 'tasks'}
                                </span>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchInput('');
                                            navigateWithFilters({
                                                status: 'all',
                                                priority: 'all',
                                                search: '',
                                            });
                                        }}
                                        className="font-medium text-amber-600 hover:text-amber-500 dark:text-amber-400"
                                    >
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </section>
                </main>
            </div>

            {modalOpen && (
                <TaskModal
                    key={editingTodo ? `edit-${editingTodo.id}` : 'create'}
                    todo={editingTodo}
                    onClose={() => {
                        setModalOpen(false);
                        setEditingTodo(null);
                    }}
                />
            )}

            {confirmState && (
                <ConfirmModal
                    title={
                        confirmState.type === 'delete'
                            ? 'Delete task'
                            : 'Clear completed tasks'
                    }
                    description={
                        confirmState.type === 'delete'
                            ? `Are you sure you want to delete "${confirmState.todo.title}"? This action cannot be undone.`
                            : `This will permanently remove all ${counts.completed} completed ${counts.completed === 1 ? 'task' : 'tasks'}.`
                    }
                    confirmLabel={
                        confirmState.type === 'delete' ? 'Delete' : 'Clear all'
                    }
                    processing={confirmProcessing}
                    onConfirm={handleConfirmAction}
                    onClose={() => setConfirmState(null)}
                />
            )}

            {visibleToast && (
                <Toast
                    message={visibleToast}
                    onDismiss={() => setDismissedToast(visibleToast)}
                />
            )}
        </>
    );
}
