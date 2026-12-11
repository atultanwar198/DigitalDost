"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Leaf,
  LockKeyhole,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Reminder } from "@/lib/supabase";

type ViewState = "checking" | "login" | "app";

function formatReminderDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function localDateTimeValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export default function Home() {
  const [view, setView] = useState<ViewState>("checking");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [remindAt, setRemindAt] = useState(() => localDateTimeValue(new Date(Date.now() + 60 * 60 * 1000)));

  const loadReminders = useCallback(async () => {
    const response = await fetch("/api/reminders");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Couldn't load reminders.");
    setReminders(result.reminders);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth")
      .then((response) => response.json())
      .then(async ({ authenticated }: { authenticated: boolean }) => {
        if (!active) return;
        if (!authenticated) {
          setView("login");
          return;
        }
        setView("app");
        try {
          await loadReminders();
        } catch (loadError) {
          if (active) setError(loadError instanceof Error ? loadError.message : "Couldn't load reminders.");
        }
      })
      .catch(() => {
        if (active) {
          setView("login");
          setLoginError("Couldn't connect. Please refresh and try again.");
        }
      });
    return () => {
      active = false;
    };
  }, [loadReminders]);

  const pendingReminders = useMemo(() => reminders.filter((reminder) => !reminder.is_done), [reminders]);
  const completedCount = reminders.length - pendingReminders.length;

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't sign in.");
      setView("app");
      setPassword("");
      await loadReminders();
    } catch (loginIssue) {
      setLoginError(loginIssue instanceof Error ? loginIssue.message : "Couldn't sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateReminder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, notes, remindAt: new Date(remindAt).toISOString() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't save reminder.");
      setReminders((current) =>
        [...current, result.reminder].sort((a, b) => a.remind_at.localeCompare(b.remind_at)),
      );
      setTitle("");
      setNotes("");
    } catch (createIssue) {
      setError(createIssue instanceof Error ? createIssue.message : "Couldn't save reminder.");
    } finally {
      setLoading(false);
    }
  }

  async function updateReminder(reminder: Reminder, isDone: boolean) {
    setError("");
    try {
      const response = await fetch(`/api/reminders/${reminder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDone }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't update reminder.");
      setReminders((current) =>
        current
          .map((item) => (item.id === reminder.id ? result.reminder : item))
          .sort((a, b) => Number(a.is_done) - Number(b.is_done) || a.remind_at.localeCompare(b.remind_at)),
      );
    } catch (updateIssue) {
      setError(updateIssue instanceof Error ? updateIssue.message : "Couldn't update reminder.");
    }
  }

  async function deleteReminder(reminder: Reminder) {
    setError("");
    try {
      const response = await fetch(`/api/reminders/${reminder.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn't delete reminder.");
      setReminders((current) => current.filter((item) => item.id !== reminder.id));
    } catch (deleteIssue) {
      setError(deleteIssue instanceof Error ? deleteIssue.message : "Couldn't delete reminder.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setReminders([]);
    setView("login");
  }

  if (view === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-[#788179]">
        <Leaf className="mr-2 size-4 animate-pulse text-[#376b50]" /> Getting your day ready…
      </main>
    );
  }

  if (view === "login") {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
        <div className="absolute -left-36 -top-40 size-[26rem] rounded-full bg-[#e6eee5] blur-3xl" />
        <div className="absolute -bottom-48 -right-32 size-[30rem] rounded-full bg-[#f0ecdf] blur-3xl" />
        <div className="relative w-full max-w-[410px]">
          <div className="mb-9 flex items-center justify-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-[14px] bg-[#376b50] text-white">
              <Leaf size={19} />
            </span>
            <span className="text-xl font-semibold tracking-[-0.04em]">DigitalDost</span>
          </div>
          <Card className="p-8 shadow-[0_24px_70px_-45px_rgba(27,48,34,0.28)] sm:p-9">
            <div className="mb-7">
              <span className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-[#edf4ee] text-[#376b50]">
                <LockKeyhole size={19} />
              </span>
              <h1 className="text-[26px] font-semibold tracking-[-0.04em]">Your space, just for you.</h1>
              <p className="mt-2 text-sm leading-6 text-[#788179]">Enter your password to see what’s on your mind.</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block text-sm font-medium text-[#354039]" htmlFor="password">
                Password
              </label>
              <Input
                autoComplete="current-password"
                id="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your private password"
                required
                type="password"
                value={password}
              />
              {loginError && <p role="alert" className="text-sm text-[#b34136]">{loginError}</p>}
              <Button className="w-full" disabled={loading} type="submit">
                {loading ? "Opening your space…" : "Continue"} <ArrowUpRight size={16} />
              </Button>
            </form>
          </Card>
          <p className="mt-6 text-center text-xs text-[#8b938c]">A calm little corner of the internet, made for you.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-[#e8ebe6] bg-white/80">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link className="flex items-center gap-2.5" href="/">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#376b50] text-white"><Leaf size={16} /></span>
            <span className="text-lg font-semibold tracking-[-0.04em]">DigitalDost</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#8b938c] sm:block">Your personal reminder space</span>
            <Button aria-label="Sign out" className="size-9 min-h-0 px-0" onClick={handleLogout} size="icon" variant="ghost">
              <LogOut size={17} />
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-9 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:py-12">
        <section>
          <div className="mb-8">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#edf4ee] px-3 py-1.5 text-xs font-medium text-[#376b50]">
              <Sparkles size={13} /> A little more headspace
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.055em] sm:text-[38px]">Make room for what matters.</h1>
            <p className="mt-2 text-sm text-[#788179]">Put it down here. You can pick it up at the right time.</p>
          </div>

          <div className="mb-7 grid grid-cols-2 gap-3">
            <Card className="flex items-center gap-3.5 px-4 py-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf4ee] text-[#376b50]"><Bell size={18} /></span>
              <div><p className="text-xl font-semibold tracking-tight">{pendingReminders.length}</p><p className="text-xs text-[#788179]">Coming up</p></div>
            </Card>
            <Card className="flex items-center gap-3.5 px-4 py-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#f4f1e8] text-[#9a7941]"><CheckCircle2 size={18} /></span>
              <div><p className="text-xl font-semibold tracking-tight">{completedCount}</p><p className="text-xs text-[#788179]">Taken care of</p></div>
            </Card>
          </div>

          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">Your reminders</h2>
            <span className="text-xs text-[#8b938c]">{pendingReminders.length} to come</span>
          </div>
          {error && <p role="alert" className="mb-3 rounded-xl bg-[#fff0ee] px-4 py-3 text-sm text-[#a23c33]">{error}</p>}

          {reminders.length === 0 ? (
            <Card className="flex min-h-[230px] flex-col items-center justify-center px-6 py-10 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[#edf4ee] text-[#376b50]"><CalendarDays size={21} /></span>
              <h3 className="font-medium">Nothing on the list yet</h3>
              <p className="mt-1.5 max-w-[265px] text-sm leading-6 text-[#788179]">Add a reminder when something comes to mind. You don’t have to keep it all in your head.</p>
              <a className="mt-4 text-sm font-medium text-[#376b50] hover:underline" href="#new-reminder">Make your first reminder</a>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {reminders.map((reminder) => (
                <Card className={`flex items-start gap-3.5 p-4 sm:p-5 ${reminder.is_done ? "opacity-65" : ""}`} key={reminder.id}>
                  <button
                    aria-label={reminder.is_done ? "Mark as not done" : "Mark as done"}
                    className={`mt-0.5 flex size-[21px] shrink-0 items-center justify-center rounded-full border transition-colors ${reminder.is_done ? "border-[#376b50] bg-[#376b50] text-white" : "border-[#c9d1c9] text-transparent hover:border-[#376b50]"}`}
                    onClick={() => updateReminder(reminder, !reminder.is_done)}
                    type="button"
                  ><Check size={13} /></button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${reminder.is_done ? "text-[#788179] line-through" : "text-[#28332b]"}`}>{reminder.title}</p>
                    {reminder.notes && <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#788179]">{reminder.notes}</p>}
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#788179]"><Clock3 size={13} /> {formatReminderDate(reminder.remind_at)}</p>
                  </div>
                  <Button aria-label={`Delete ${reminder.title}`} className="size-8 min-h-0 shrink-0 px-0 text-[#9aa29b] hover:text-[#b34136]" onClick={() => deleteReminder(reminder)} size="icon" variant="ghost">
                    <Trash2 size={15} />
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>

        <aside id="new-reminder" className="lg:pt-[108px]">
          <Card className="p-5 sm:p-6">
            <div className="mb-5">
              <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-[#edf4ee] text-[#376b50]"><Plus size={19} /></span>
              <h2 className="text-lg font-semibold tracking-tight">Set a reminder</h2>
              <p className="mt-1 text-sm text-[#788179]">Give future you a gentle nudge.</p>
            </div>
            <form className="space-y-4" onSubmit={handleCreateReminder}>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c574e]" htmlFor="title">What should you remember?</label>
                <Input id="title" maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Call the dentist" required value={title} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c574e]" htmlFor="remindAt">When should we remind you?</label>
                <Input id="remindAt" onChange={(event) => setRemindAt(event.target.value)} required type="datetime-local" value={remindAt} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c574e]" htmlFor="notes">A note for later <span className="font-normal text-[#9aa29b]">(optional)</span></label>
                <textarea
                  className="min-h-[86px] w-full resize-y rounded-xl border border-[#e1e6e0] bg-white px-3.5 py-3 text-sm text-[#202821] outline-none placeholder:text-[#a0a8a1] focus:border-[#85a58d]"
                  id="notes"
                  maxLength={1000}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Add a little context…"
                  value={notes}
                />
              </div>
              <Button className="w-full" disabled={loading || !title.trim() || !remindAt} type="submit">
                <Plus size={16} /> {loading ? "Saving…" : "Save reminder"}
              </Button>
            </form>
          </Card>
          <p className="px-2 pt-4 text-center text-xs leading-5 text-[#919a92]">Your reminders are private and saved to your own Supabase database.</p>
        </aside>
      </div>
      <footer className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 px-5 pb-8 text-xs text-[#a0a8a1]">
        <Leaf size={12} /> One thing at a time.
      </footer>
    </main>
  );
}
