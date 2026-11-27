const url = new URL(location.href);
const ref = document.referrer;
const source =
  /instagram/i.test(url.searchParams.get("utm_source") || "") ||
  /instagram\.com/i.test(ref)
    ? "Instagram"
    : /google\.|yandex\.|bing\./i.test(ref)
      ? "Поиск"
      : ref && !ref.startsWith(location.origin + "/")
        ? "Другая ссылка"
        : "Прямой";

// Anonymous session metrics enabled by default (no cookies/PII); opt-out via footer checkbox
export function allowed() {
  try {
    return sessionStorage.getItem("metrics") !== "no";
  } catch {
    return true;
  }
}

export function visit() {
  if (!allowed()) return null;
  try {
    let id = sessionStorage.getItem("visit");
    if (!id || Date.now() - Number(sessionStorage.getItem("last")) > 1800000) {
      id = crypto.randomUUID();
      sessionStorage.setItem("visit", id);
    }
    sessionStorage.setItem("last", Date.now());
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function log(kind, section, tour = "", seconds = 0) {
  const sid = visit();
  if (!sid) return;
  fetch("/api/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: crypto.randomUUID(),
      visit: sid,
      source,
      kind,
      section,
      tour,
      seconds,
    }),
    keepalive: true,
  }).catch(() => {});
}

export function watchSections() {
  log("page_view", "home");
  let lastAction = Date.now(),
    sample = Date.now();
  const active = () => {
    lastAction = Date.now();
  };
  const reset = () => {
    sample = Date.now();
  };
  const events = ["scroll", "pointerdown", "keydown"];
  events.forEach((name) =>
    window.addEventListener(name, active, { passive: true }),
  );
  document.addEventListener("visibilitychange", reset);
  const id = setInterval(() => {
    const now = Date.now(),
      seconds = Math.min(15, Math.floor((now - sample) / 1000));
    sample = now;
    if (
      !seconds ||
      document.hidden ||
      !document.hasFocus() ||
      now - lastAction > 60000 ||
      !allowed()
    )
      return;
    const el =
      document.querySelector("dialog[open]") ||
      document
        .elementFromPoint(innerWidth / 2, innerHeight / 2)
        ?.closest("[data-section]");
    if (el?.dataset.section)
      log("engaged", el.dataset.section, el.dataset.tour, seconds);
  }, 6000);
  return () => {
    clearInterval(id);
    events.forEach((name) => window.removeEventListener(name, active));
    document.removeEventListener("visibilitychange", reset);
  };
}
