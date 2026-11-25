export type TodoPriority = 'low' | 'medium' | 'high';

export type TodoStatusFilter = 'all' | 'open' | 'completed';

export type Todo = {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    priority: TodoPriority;
    due_date: string | null;
    completed_at: string | null;
    created_at: string | null;
};

export type TodoCounts = {
    all: number;
    open: number;
    completed: number;
};

export type TodoFilters = {
    status: TodoStatusFilter;
    priority: 'all' | TodoPriority;
    search: string;
};
