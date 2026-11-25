<?php

namespace Database\Factories;

use App\Models\Todo;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Todo>
 */
class TodoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'description' => fake()->optional(0.6)->sentence(10),
            'is_completed' => false,
            'priority' => fake()->randomElement(Todo::PRIORITIES),
            'due_date' => fake()->optional(0.6)->dateTimeBetween('now', '+14 days')?->format('Y-m-d'),
            'completed_at' => null,
        ];
    }

    public function completed(): static
    {
        return $this->state(fn (): array => [
            'is_completed' => true,
            'completed_at' => now(),
        ]);
    }

    public function priority(string $priority): static
    {
        return $this->state(fn (): array => [
            'priority' => $priority,
        ]);
    }
}
