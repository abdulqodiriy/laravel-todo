<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        <script>
            if (localStorage.getItem('tasks-theme') === 'dark') {
                document.documentElement.classList.add('dark');
            }
        </script>

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Tasks') }}</title>
        </x-inertia::head>
    </head>
    <body class="bg-zinc-50 font-sans text-zinc-950 antialiased selection:bg-amber-500/20 selection:text-amber-900 dark:bg-zinc-950 dark:text-zinc-50 dark:selection:text-amber-200">
        <x-inertia::app />
    </body>
</html>
