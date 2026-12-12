# DigitalDost reminders

A private, single-user reminder app built with Next.js, React, Tailwind CSS, shadcn-style UI components, API routes, and Supabase PostgreSQL.

## Get started

1. Install Node.js 20.9 or newer.
2. Create a Supabase project at [supabase.com](https://supabase.com).
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
   If you already ran an earlier version, run the updated script again to add task fields, repeat-task support, and Telegram response tracking.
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

Tasks include a category, category-specific details, priority, notes, and an optional repeat schedule. Completing a one-time task deletes it; completing a repeating task creates its next occurrence in the same series. When Telegram is connected and the scheduler is configured, due reminders are sent as Telegram messages.
Dashboard sections have direct routes: `/dashboard`, `/tasks`, `/up-next`, `/insights`, and `/telegram`. The root route (`/`) opens the overview.

## Telegram reminders

1. Create the bot with [BotFather](https://t.me/BotFather) using `/newbot`.
2. Set `TELEGRAM_BOT_TOKEN` to the private bot token in the server environment only.
3. Set `TELEGRAM_BOT_USERNAME` to the bot username without `@`.
4. Set `TELEGRAM_WEBHOOK_SECRET` to a random secret of at least 32 characters.
5. Set `TELEGRAM_WEBHOOK_URL` to `https://digitaldost-fxci.onrender.com/api/webhooks/telegram` (or your deployed app's equivalent).
6. Set `CRON_SECRET` to a separate random secret for the reminder scheduler.
7. Run the updated [`supabase/schema.sql`](./supabase/schema.sql) in Supabase.
8. Open DigitalDost and use **Connect Telegram**. Telegram opens the bot; send `/start` from the generated link.

The bot never receives or stores the Telegram account's phone number. It stores only the Telegram chat ID and optional username. Use `/stop` in Telegram or the dashboard disconnect control to disable delivery.
If Telegram was already connected before this update, disconnect and reconnect once so the webhook subscribes to button responses.

### Schedule Telegram reminders with Supabase

Render does not run the schedule in `vercel.json`. To have Supabase call the protected processing route every minute:

1. Rotate `CRON_SECRET` if its previous value was shared. Set the new value in your Render environment and redeploy.
2. In Supabase, open **Database > Vault** and add two secrets:
   - `digitaldost_telegram_process_url`: `https://digitaldost-fxci.onrender.com/api/telegram/process` (use your deployed app URL if different).
   - `digitaldost_cron_secret`: the same current `CRON_SECRET` value from Render, without the `Bearer ` prefix.
3. Run [`supabase/telegram-cron.sql`](./supabase/telegram-cron.sql) in the Supabase SQL Editor. The script replaces any existing job with the same name and does not contain secret values.
4. Wait a minute, then check the `net._http_response` query at the end of the script. An HTTP `200` means the route accepted the request; `401` means the Vault secret and Render `CRON_SECRET` do not match.
5. Disable the old cron-job.org task once Supabase scheduling works to avoid duplicate calls.

Supabase Vault encrypts secrets at rest. The `pg_net` extension temporarily queues request headers to make the HTTP call, so limit database access to trusted administrators.
The processor scans due reminders in pages and skips sent deliveries; failed deliveries are retried up to five times. Each sent reminder includes **Completed** and **Missed** buttons. A response updates the dashboard automatically; missed tasks are closed and shown in the Missed filter.
