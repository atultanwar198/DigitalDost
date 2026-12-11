# DigitalDost reminders

A private, single-user reminder app built with Next.js, React, Tailwind CSS, shadcn-style UI components, API routes, and Supabase PostgreSQL.

## Get started

1. Install Node.js 20.9 or newer.
2. Create a Supabase project at [supabase.com](https://supabase.com).
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
   If you already ran an earlier version, run the updated script again to grant the server role access to the table.
4. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`: the project URL from Supabase settings.
   - `SUPABASE_SERVICE_ROLE_KEY`: the project service-role key. Keep it private; it is only read by server routes.
   - `REMINDER_PASSWORD`: a strong password for the single user.
   - `SESSION_SECRET`: a random secret with at least 32 characters (for example, generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
5. Install dependencies and run the site:

   ```bash
   npm install
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) and enter `REMINDER_PASSWORD`.

The login uses a signed, HTTP-only session cookie. Reminder API routes require that session, and all database access stays on the server. The Supabase service-role key bypasses Row Level Security, so never expose it in client-side code or commit `.env.local`.

This version saves reminders and displays them in the app; it does not send push notifications, emails, or background alerts at the scheduled time.
