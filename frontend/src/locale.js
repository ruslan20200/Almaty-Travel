import { useSyncExternalStore } from "react";

function initialLanguage() {
  const value = new URL(location.href).searchParams.get("lang");
  if (value === "en" || value === "ru") return value;
  try {
    return localStorage.getItem("almaty-language") === "en" ? "en" : "ru";
  } catch {
    return "ru";
  }
}
let language = location.pathname.startsWith("/editor")
  ? "ru"
  : initialLanguage();
const listeners = new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function useLanguage() {
  return useSyncExternalStore(subscribe, () => language);
}
export function t(ru, en) {
  return language === "en" ? en : ru;
}
function refresh(next) {
  language = next;
  document.documentElement.lang = next;
  document.title = t(
    "Almaty Travel — частные туры из Алматы",
    "Almaty Travel — private tours from Almaty",
  );
  const description = t(
    "Частные туры из Алматы с гидом-водителем. Сравните маршруты и узнайте стоимость для вашей группы.",
    "Compare private tours from Almaty with a guide-driver and request a quote for your group.",
  );
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:description"]').content =
    description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  listeners.forEach((listener) => listener());
}
export function changeLanguage() {
  const next = language === "ru" ? "en" : "ru";
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  history.pushState({}, "", url);
  try {
    localStorage.setItem("almaty-language", next);
  } catch {}
  refresh(next);
}
window.addEventListener("popstate", (e) =>
  refresh(e.state?.language ?? initialLanguage()),
);
if (!new URL(location.href).searchParams.has("lang"))
  history.replaceState({ ...history.state, language }, "");
refresh(language);
export function localize(item) {
  if (language !== "en" || !item?.en) return item;
  return {
    ...item,
    ...Object.fromEntries(Object.entries(item.en).filter(([, value]) => value)),
  };
}
