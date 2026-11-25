import { cn } from '@/lib/utils';
import type { TodoPriority } from '@/types';

const priorityStyles: Record<
    TodoPriority,
    { label: string; badge: string; dot: string }
> = {
    high: {
        label: 'High',
        badge: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20',
        dot: 'bg-rose-500',
    },
    medium: {
        label: 'Medium',
        badge: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20',
        dot: 'bg-amber-500',
    },
    low: {
        label: 'Low',
        badge: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-400 dark:ring-zinc-400/20',
        dot: 'bg-zinc-400',
    },
};

type PriorityBadgeProps = {
    priority: TodoPriority;
    className?: string;
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
    const config = priorityStyles[priority];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                config.badge,
                className,
            )}
        >
            <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
            {config.label}
        </span>
    );
}
