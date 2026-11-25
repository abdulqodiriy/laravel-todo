<?php

namespace Database\Seeders;

use App\Models\Todo;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (Todo::query()->exists()) {
            return;
        }

        $tasks = [
            [
                'title' => 'Review Q4 database backup strategy',
                'description' => 'Verify PostgreSQL point-in-time recovery snapshots and retention schedule.',
                'priority' => 'high',
                'due_date' => now()->addDay()->format('Y-m-d'),
                'is_completed' => false,
                'completed_at' => null,
            ],
            [
                'title' => 'Refine table empty states and keyboard shortcuts',
                'description' => 'Ensure Enter submits quick-add tasks and Escape dismisses active modals.',
                'priority' => 'medium',
                'due_date' => now()->addDays(3)->format('Y-m-d'),
                'is_completed' => false,
                'completed_at' => null,
            ],
            [
                'title' => 'Prepare release changelog notes',
                'description' => 'Summarize recent UI polish and performance improvements for the team.',
                'priority' => 'low',
                'due_date' => now()->addDays(5)->format('Y-m-d'),
                'is_completed' => false,
                'completed_at' => null,
            ],
            [
                'title' => 'Configure PostgreSQL connection and run initial migrations',
                'description' => 'Verify schema creation on local PostgreSQL instance.',
                'priority' => 'medium',
                'due_date' => now()->format('Y-m-d'),
                'is_completed' => true,
                'completed_at' => now()->subHour(),
            ],
        ];

        foreach ($tasks as $task) {
            Todo::query()->create($task);
        }
    }
}
