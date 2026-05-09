"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const stored = window.localStorage.getItem("fit-theme");
    const enabled = stored ? stored === "dark" : true;
    setDark(enabled);
    document.documentElement.classList.toggle("dark", enabled);
    document.documentElement.classList.toggle("light", !enabled);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    window.localStorage.setItem("fit-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.classList.toggle("light", !next);
  }

  const Icon = dark ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggle}
      title="Toggle theme"
      className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.06] text-white transition hover:border-accent/60 hover:text-accent light:border-black/10 light:bg-black/[0.04] light:text-ink"
    >
      <Icon size={18} />
    </button>
  );
}
