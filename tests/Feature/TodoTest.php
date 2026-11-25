<?php

namespace Tests\Feature;

use App\Models\Todo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TodoTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_renders_todos_and_counts(): void
    {
        Todo::factory()->create(['title' => 'Open task', 'is_completed' => false]);
        Todo::factory()->completed()->create(['title' => 'Finished task']);

        $this->get(route('todos.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('todos/index')
                ->has('todos', 2)
                ->where('counts.all', 2)
                ->where('counts.open', 1)
                ->where('counts.completed', 1)
            );
    }

    public function test_can_create_a_todo(): void
    {
        $this->post(route('todos.store'), [
            'title' => 'Configure PostgreSQL backups',
            'description' => 'Automated daily pg_dump',
            'priority' => 'high',
            'due_date' => '2026-12-01',
        ])->assertRedirect();

        $this->assertDatabaseHas('todos', [
            'title' => 'Configure PostgreSQL backups',
            'description' => 'Automated daily pg_dump',
            'priority' => 'high',
            'is_completed' => false,
        ]);
    }

    public function test_title_is_required_when_creating_a_todo(): void
    {
        $this->post(route('todos.store'), [
            'title' => '',
            'priority' => 'medium',
        ])->assertSessionHasErrors('title');
    }

    public function test_can_update_a_todo_and_toggle_completion(): void
    {
        $todo = Todo::factory()->create([
            'title' => 'Draft spec',
            'priority' => 'low',
            'is_completed' => false,
        ]);

        $this->patch(route('todos.update', $todo), [
            'title' => 'Finalize spec',
            'description' => 'Updated notes',
            'priority' => 'high',
            'due_date' => '2026-12-05',
            'is_completed' => true,
        ])->assertRedirect();

        $todo->refresh();
        $this->assertSame('Finalize spec', $todo->title);
        $this->assertSame('high', $todo->priority);
        $this->assertTrue($todo->is_completed);
        $this->assertNotNull($todo->completed_at);

        $this->patch(route('todos.toggle', $todo))->assertRedirect();

        $todo->refresh();
        $this->assertFalse($todo->is_completed);
        $this->assertNull($todo->completed_at);
    }

    public function test_can_filter_todos_by_status_priority_and_search(): void
    {
        Todo::factory()->create([
            'title' => 'Fix billing webhook',
            'priority' => 'high',
            'is_completed' => false,
        ]);
        Todo::factory()->completed()->create([
            'title' => 'Fix footer spacing',
            'priority' => 'low',
        ]);

        $this->get(route('todos.index', [
            'status' => 'open',
            'priority' => 'high',
            'search' => 'BILLING',
        ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('todos/index')
                ->has('todos', 1)
                ->where('todos.0.title', 'Fix billing webhook')
            );
    }

    public function test_can_delete_a_todo_and_clear_completed(): void
    {
        $open = Todo::factory()->create(['title' => 'Keep me']);
        $doneA = Todo::factory()->completed()->create(['title' => 'Done A']);
        $doneB = Todo::factory()->completed()->create(['title' => 'Done B']);

        $this->delete(route('todos.destroy', $doneA))->assertRedirect();
        $this->assertDatabaseMissing('todos', ['id' => $doneA->id]);

        $this->delete(route('todos.clear-completed'))->assertRedirect();
        $this->assertDatabaseMissing('todos', ['id' => $doneB->id]);
        $this->assertDatabaseHas('todos', ['id' => $open->id]);
    }
}
