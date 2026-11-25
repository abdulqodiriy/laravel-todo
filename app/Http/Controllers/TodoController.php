<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTodoRequest;
use App\Http\Requests\UpdateTodoRequest;
use App\Models\Todo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TodoController extends Controller
{
    public function index(Request $request): Response
    {
        $status = in_array($request->string('status')->toString(), ['all', 'open', 'completed'], true)
            ? $request->string('status')->toString()
            : 'all';

        $priority = in_array($request->string('priority')->toString(), ['all', ...Todo::PRIORITIES], true)
            ? $request->string('priority')->toString()
            : 'all';

        $search = trim($request->string('search')->toString());

        $query = Todo::query();

        if ($status === 'open') {
            $query->where('is_completed', false);
        } elseif ($status === 'completed') {
            $query->where('is_completed', true);
        }

        if ($priority !== 'all') {
            $query->where('priority', $priority);
        }

        if ($search !== '') {
            $pattern = '%'.mb_strtolower($search).'%';
            $query->where(function ($subQuery) use ($pattern): void {
                $subQuery
                    ->whereRaw('LOWER(title) LIKE ?', [$pattern])
                    ->orWhereRaw("LOWER(COALESCE(description, '')) LIKE ?", [$pattern]);
            });
        }

        $todos = $query
            ->orderBy('is_completed')
            ->orderByRaw("CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderByRaw('CASE WHEN due_date IS NULL THEN 1 ELSE 0 END')
            ->orderBy('due_date')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Todo $todo): array => [
                'id' => $todo->id,
                'title' => $todo->title,
                'description' => $todo->description,
                'is_completed' => $todo->is_completed,
                'priority' => $todo->priority,
                'due_date' => $todo->due_date?->format('Y-m-d'),
                'completed_at' => $todo->completed_at?->toIso8601String(),
                'created_at' => $todo->created_at?->toIso8601String(),
            ]);

        $counts = [
            'all' => Todo::query()->count(),
            'open' => Todo::query()->where('is_completed', false)->count(),
            'completed' => Todo::query()->where('is_completed', true)->count(),
        ];

        return Inertia::render('todos/index', [
            'todos' => $todos,
            'counts' => $counts,
            'filters' => [
                'status' => $status,
                'priority' => $priority,
                'search' => $search,
            ],
        ]);
    }

    public function store(StoreTodoRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Todo::query()->create([
            'title' => trim($validated['title']),
            'description' => isset($validated['description']) && trim($validated['description']) !== ''
                ? trim($validated['description'])
                : null,
            'priority' => $validated['priority'] ?? 'medium',
            'due_date' => $validated['due_date'] ?? null,
            'is_completed' => false,
        ]);

        return back()->with('success', 'Task created.');
    }

    public function update(UpdateTodoRequest $request, Todo $todo): RedirectResponse
    {
        $validated = $request->validated();
        $isCompleted = array_key_exists('is_completed', $validated)
            ? (bool) $validated['is_completed']
            : $todo->is_completed;

        $completedAt = $todo->completed_at;
        if ($isCompleted && ! $todo->is_completed) {
            $completedAt = now();
        } elseif (! $isCompleted) {
            $completedAt = null;
        }

        $todo->update([
            'title' => trim($validated['title']),
            'description' => isset($validated['description']) && trim($validated['description']) !== ''
                ? trim($validated['description'])
                : null,
            'priority' => $validated['priority'],
            'due_date' => $validated['due_date'] ?? null,
            'is_completed' => $isCompleted,
            'completed_at' => $completedAt,
        ]);

        return back()->with('success', 'Task updated.');
    }

    public function toggle(Todo $todo): RedirectResponse
    {
        $nextState = ! $todo->is_completed;

        $todo->update([
            'is_completed' => $nextState,
            'completed_at' => $nextState ? now() : null,
        ]);

        return back()->with('success', $nextState ? 'Task completed.' : 'Task reopened.');
    }

    public function destroy(Todo $todo): RedirectResponse
    {
        $todo->delete();

        return back()->with('success', 'Task deleted.');
    }

    public function clearCompleted(): RedirectResponse
    {
        $deleted = Todo::query()->where('is_completed', true)->delete();

        return back()->with('success', $deleted === 1 ? 'Cleared 1 completed task.' : "Cleared {$deleted} completed tasks.");
    }
}
