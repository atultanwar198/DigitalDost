-- Before running this script, add these secrets in Supabase Dashboard > Database > Vault:
-- digitaldost_telegram_process_url = https://digitaldost-fxci.onrender.com/api/telegram/process
-- digitaldost_cron_secret = the current Render CRON_SECRET value (without "Bearer ")
-- Rotate any CRON_SECRET previously shared in chat before storing it.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$
begin
  if not exists (
    select 1
    from vault.decrypted_secrets
    where name = 'digitaldost_telegram_process_url'
  ) then
    raise exception 'Add the digitaldost_telegram_process_url secret to Supabase Vault first.';
  end if;

  if not exists (
    select 1
    from vault.decrypted_secrets
    where name = 'digitaldost_cron_secret'
  ) then
    raise exception 'Add the digitaldost_cron_secret secret to Supabase Vault first.';
  end if;
end
$$;

select cron.unschedule(jobid)
from cron.job
where jobname = 'digitaldost-telegram-reminders';

select cron.schedule(
  'digitaldost-telegram-reminders',
  '* * * * *',
  $job$
    select net.http_get(
      url := (
        select decrypted_secret
        from vault.decrypted_secrets
        where name = 'digitaldost_telegram_process_url'
      ),
      headers := jsonb_build_object(
        'Authorization',
        'Bearer ' || (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'digitaldost_cron_secret'
        )
      ),
      timeout_milliseconds := 10000
    );
  $job$
);

-- Confirm the job is installed:
select jobid, schedule, active
from cron.job
where jobname = 'digitaldost-telegram-reminders';

-- Check the latest HTTP results after waiting for a minute:
select id, status_code, timed_out, error_msg, created
from net._http_response
order by created desc
limit 10;
