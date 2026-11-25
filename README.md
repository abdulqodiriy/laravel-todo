# Laravel Todo (Filament-Inspired)

A clean, minimal Todo web application built with **Laravel 13**, **Inertia.js v3**, **React 19**, **Tailwind CSS v4**, and **PostgreSQL**. No authentication required — open and start managing tasks right away.

## Features

- **Minimal FilamentPHP-inspired UI** — clean zinc surfaces, amber accent, crisp ring borders, soft semantic priority badges, and light/dark theme toggle
- **Fast Task Management** — inline quick-add bar (`Enter` to create) plus full Create / Edit modal with notes, priority (`Low`, `Medium`, `High`), and due dates
- **Smart Filtering & Search** — segmented status tabs (`All`, `Open`, `Completed`) with live counts, priority filter, and debounced case-insensitive search
- **PostgreSQL Persistence** — backed by PostgreSQL with indexed columns and Eloquent migrations
- **Bulk Cleanup & Confirmations** — one-click completion toggle, delete confirmation dialogs, and "Clear completed" action

## Tech Stack

- **Backend:** PHP 8.3+, Laravel 13, Inertia Laravel v3, PostgreSQL (`pdo_pgsql`)
- **Frontend:** React 19, TypeScript, Inertia React v3, Tailwind CSS v4, Lucide Icons, Vite+

## Getting Started

### Prerequisites

- PHP 8.3+ with `pdo_pgsql` and `pgsql` extensions
- Composer
- Node.js 20+ & `pnpm` (or `npm` v10+)
- PostgreSQL 15+

### Installation

```bash
git clone https://github.com/abdulqodiriy/laravel-todo.git
cd laravel-todo

composer install
pnpm install

cp .env.example .env
php artisan key:generate
```

Configure your PostgreSQL credentials in `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=laravel_todo
DB_USERNAME=your_pg_user
DB_PASSWORD=your_pg_password
```

Run migrations (optionally with `--seed` for starter tasks) and build frontend assets:

```bash
php artisan migrate --seed
pnpm run build
```

Start the application on port `8787`:

```bash
php artisan serve --port=8787
```

Then open [http://127.0.0.1:8787](http://127.0.0.1:8787).

## Testing & Quality Checks

```bash
# PHP formatting + PHPUnit feature tests
composer test

# TypeScript type-check + lint + format check
pnpm run types:check
pnpm run check
```
