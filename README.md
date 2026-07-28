# AeroHarvest

Farm-to-table logistics dashboard built with Vite, React, Tailwind, shadcn/ui, and Supabase.

## Run locally

```bash
npm install
npm run dev
```

If Supabase environment variables are not present, the app runs in local demo mode. Use the demo buttons on the login page, or sign in with one of these accounts:

```text
marcus@urbanplate.sg / password
somchai@farm.co / password
admin@aeroharvest.io / password
```

## Supabase setup

Create a `.env` file from `.env.example`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Then apply the SQL files in `supabase/migrations` to your Supabase project. The auth trigger creates the matching `profiles` row during signup, and roles are stored in `profiles.role`.
