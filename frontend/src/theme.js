import { useSyncExternalStore } from "react";

const mq =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

function readStored() {
  try {
    const v = localStorage.getItem("color-scheme");
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function getMeta() {
  return document.querySelector('meta[name="color-scheme"]');
}

let stored = typeof window !== "undefined" ? readStored() : null;
let systemDark = mq ? mq.matches : false;
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn());
}

function applyMeta(value) {
  const meta = getMeta();
  if (meta) meta.content = value ?? "light dark";
}

if (typeof window !== "undefined") {
  applyMeta(stored);
  mq?.addEventListener("change", (e) => {
    systemDark = e.matches;
    // Per modern-web-guidance dark-mode-toggle: never remove stored override on OS change
    emit();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      stored = e.newValue === "light" || e.newValue === "dark" ? e.newValue : null;
      applyMeta(stored);
      emit();
    }
  });
}

function getSnapshot() {
  const resolved = stored ?? (systemDark ? "dark" : "light");
  return `${resolved}:${stored ?? "system"}`;
}

export function useTheme() {
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getSnapshot,
  );
  const [resolved, mode] = snap.split(":");
  return {
    resolved,
    mode,
    isDark: resolved === "dark",
    isSystem: mode === "system",
  };
}

export function setThemePreference(nextMode) {
  const update = () => {
    const currentSystem = mq?.matches ? "dark" : "light";
    if (nextMode === "system" || !nextMode) {
      stored = null;
      try {
        localStorage.removeItem("color-scheme");
      } catch {}
    } else if (nextMode === "light" || nextMode === "dark") {
      if (nextMode === currentSystem && stored !== null) {
        stored = null;
        try {
          localStorage.removeItem("color-scheme");
        } catch {}
      } else {
        stored = nextMode;
        try {
          localStorage.setItem("color-scheme", nextMode);
        } catch {}
      }
    }
    applyMeta(stored);
    emit();
  };

  if (
    typeof document !== "undefined" &&
    document.startViewTransition &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(update);
  } else {
    update();
  }
}

export function toggleTheme() {
  const currentSystem = mq?.matches ? "dark" : "light";
  const currentRendered = stored ?? currentSystem;
  const target = currentRendered === "dark" ? "light" : "dark";
  if (target === currentSystem) {
    setThemePreference("system");
  } else {
    setThemePreference(target);
  }
}
