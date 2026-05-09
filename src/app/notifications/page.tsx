"use client";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";

export default function NotificationsPage() {
  const { profile, markNotificationsRead, clearNotifications } = useLocalProfile();

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Local Notifications</p>
          <h1 className="mt-3 text-4xl font-black text-white light:text-ink">Notifications</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={markNotificationsRead} className="rounded-md border border-white/10 px-3 py-2 text-sm font-bold text-white light:border-black/10 light:text-ink">
            Mark read
          </button>
          <button onClick={clearNotifications} className="rounded-md bg-punch px-3 py-2 text-sm font-black text-white">
            Clear
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {profile.notifications.length === 0 ? (
          <p className="rounded-md border border-white/10 bg-white/[0.04] p-5 text-sm text-white/60 light:border-black/10 light:bg-white/75 light:text-ink/60">
            No notifications yet.
          </p>
        ) : (
          profile.notifications.map((notification) => (
            <article key={notification.id} className="rounded-md border border-white/10 bg-white/[0.04] p-4 light:border-black/10 light:bg-white/75">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-black text-white light:text-ink">{notification.title}</h2>
                {!notification.readAt ? <span className="rounded bg-accent px-2 py-1 text-xs font-black text-ink">New</span> : null}
              </div>
              <p className="mt-2 text-sm text-white/65 light:text-ink/65">{notification.body}</p>
              <p className="mt-3 text-xs text-white/40 light:text-ink/40">{new Date(notification.createdAt).toLocaleString()}</p>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
