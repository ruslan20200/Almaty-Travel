import { useSyncExternalStore } from "react";
import { t } from "./locale.js";

const USD_TO_KZT = 500;

function initialCurrency() {
  try {
    const saved = localStorage.getItem("almaty-currency");
    return saved === "USD" || saved === "KZT" ? saved : "KZT";
  } catch {
    return "KZT";
  }
}

let currency = typeof window !== "undefined" ? initialCurrency() : "KZT";
const currencyListeners = new Set();

export function useCurrency() {
  return useSyncExternalStore(
    (cb) => {
      currencyListeners.add(cb);
      return () => currencyListeners.delete(cb);
    },
    () => currency,
  );
}

export function toggleCurrency() {
  currency = currency === "KZT" ? "USD" : "KZT";
  try {
    localStorage.setItem("almaty-currency", currency);
  } catch {}
  currencyListeners.forEach((cb) => cb());
}

const categories = {
  tour: ["Джип-туры и экскурсии", "4×4 Tours & Excursions"],
  active: ["Хайкинг и экстрим", "Hiking & Adventure"],
  air: ["Вертолёты и самолёты", "Scenic Flights"],
  winter: ["Зима и горные лыжи", "Winter & Ski"],
  service: ["Юрты, авто и гиды", "Yurts & Private Services"],
};

export function categoryName(key) {
  return t(...(categories[key] || categories.tour));
}

export function formatAmount(usdAmount, curr = currency) {
  const n = Number(usdAmount);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (curr === "KZT") {
    const kzt = Math.round((n * USD_TO_KZT) / 1000) * 1000;
    return new Intl.NumberFormat("ru-RU").format(kzt) + " ₸";
  }
  return "$" + new Intl.NumberFormat("en-US").format(n);
}

export function priceLabel(item, curr = currency) {
  if (item.rate) return item.rate;
  if (item.id === "snow-school")
    return curr === "USD"
      ? t("Групповой урок · ~$50 / чел.", "Group lesson · ~$50 / person")
      : t(
          "Групповой урок · 25 000 ₸ / чел.",
          "Group lesson · 25,000 KZT / person",
        );
  if (item.listing?.amount) {
    const formatted = formatAmount(item.listing.amount, curr);
    return t("Ориентир · ", "Guide price · ") + formatted;
  }
  return t("Расчёт под вашу группу", "Custom group quote");
}

export function splitPriceLabel(item, guests = 4, curr = currency) {
  if (item.id === "snow-school") {
    return curr === "USD"
      ? t("~$50 с участника", "~$50 per guest")
      : t("25 000 ₸ с участника", "25,000 KZT per guest");
  }
  const amount = Number(item.listing?.amount);
  if (!Number.isFinite(amount) || amount <= 0 || guests < 1) return null;
  const perGuest = Math.max(1, Math.round(amount / guests));
  if (curr === "KZT") {
    const kzt = Math.round((perGuest * USD_TO_KZT) / 500) * 500;
    return (
      "~" +
      new Intl.NumberFormat("ru-RU").format(kzt) +
      t(" ₸ / чел. при группе ", " KZT / guest for ") +
      guests
    );
  }
  return (
    "~$" + perGuest + t(" / чел. при группе ", " / guest for ") + guests
  );
}

export function itemSeason(item) {
  const cat = item.listing?.category || "tour";
  if (cat === "winter" || item.id.includes("winter") || item.id === "snow-school")
    return "winter";
  if (
    item.id.includes("camp") ||
    item.id.includes("walk") ||
    item.id.includes("horse") ||
    item.id.includes("bike")
  )
    return "summer";
  return "all";
}

export function matchesQuery(item, query) {
  if (!query || !query.trim()) return true;
  const norm = (text) => String(text || "").toLocaleLowerCase().replaceAll("ё", "е");
  const haystack = norm(
    [item.title, item.places, item.description, item.program].join(" "),
  );
  return norm(query)
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function whatsappHref(tour, note = "") {
  let url =
    "/api/whatsapp?lang=" +
    t("ru", "en") +
    (tour ? "&tour=" + encodeURIComponent(tour.id) : "");
  if (note) url += "&note=" + encodeURIComponent(note);
  return url;
}
