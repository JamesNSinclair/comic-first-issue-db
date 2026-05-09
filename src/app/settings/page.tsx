"use client";

import { useState } from "react";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";

export default function SettingsPage() {
  const {
    profile,
    updateDisplayName,
    updatePreferences,
    resetProfile,
    exportProfile,
    importProfile,
    clearNotifications
  } = useLocalProfile();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [importText, setImportText] = useState("");
  const [message, setMessage] = useState("");

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Local Profile</p>
        <h1 className="mt-3 text-4xl font-black text-white light:text-ink">Settings</h1>
      </div>

      <section className="rounded-md border border-white/10 bg-white/[0.04] p-5 light:border-black/10 light:bg-white/75">
        <h2 className="text-xl font-black text-white light:text-ink">Profile</h2>
        <label className="mt-4 block text-sm font-bold text-white/70 light:text-ink/70">
          Display name
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-white/10 bg-white/[0.06] px-3 text-white outline-none light:border-black/10 light:bg-white light:text-ink"
          />
        </label>
        <button
          onClick={() => updateDisplayName(displayName)}
          className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-black text-ink"
        >
          Save profile
        </button>
      </section>

      <section className="rounded-md border border-white/10 bg-white/[0.04] p-5 light:border-black/10 light:bg-white/75">
        <h2 className="text-xl font-black text-white light:text-ink">Dashboard Preferences</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(profile.preferences).map(([key, value]) => (
            <label key={key} className="flex items-center gap-2 text-sm font-bold text-white/70 light:text-ink/70">
              <input
                type="checkbox"
                checked={Boolean(value)}
                onChange={(event) => updatePreferences({ [key]: event.target.checked })}
              />
              {key.replace(/([A-Z])/g, " $1")}
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-white/10 bg-white/[0.04] p-5 light:border-black/10 light:bg-white/75">
        <h2 className="text-xl font-black text-white light:text-ink">Import / Export</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => {
              void navigator.clipboard.writeText(exportProfile());
              setMessage("Profile JSON copied.");
            }}
            className="rounded-md bg-cyan px-4 py-2 text-sm font-black text-ink"
          >
            Export profile JSON
          </button>
          <button onClick={clearNotifications} className="rounded-md border border-white/10 px-4 py-2 text-sm font-bold text-white light:border-black/10 light:text-ink">
            Clear notifications
          </button>
          <button onClick={resetProfile} className="rounded-md bg-punch px-4 py-2 text-sm font-black text-white">
            Reset local data
          </button>
        </div>
        <textarea
          value={importText}
          onChange={(event) => setImportText(event.target.value)}
          placeholder="Paste exported profile JSON"
          className="mt-4 min-h-36 w-full rounded-md border border-white/10 bg-white/[0.06] p-3 text-sm text-white outline-none light:border-black/10 light:bg-white light:text-ink"
        />
        <button
          onClick={() => setMessage(importProfile(importText) ? "Profile imported." : "Import failed.")}
          className="mt-3 rounded-md bg-accent px-4 py-2 text-sm font-black text-ink"
        >
          Import profile JSON
        </button>
        {message ? <p className="mt-3 text-sm text-accent">{message}</p> : null}
      </section>
    </main>
  );
}
