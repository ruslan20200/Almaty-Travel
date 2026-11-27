import newPhotos from "./catalogue-photos.json";
import { t, useLanguage, changeLanguage } from "./locale.js";
import React from "react";
import { ArrowUpRight, Globe2, Menu } from "lucide-react";
export const photos = {
  "charyn-river-panorama.webp": "Чарынский каньон",
  "kaindy.webp": "Озеро Каинды",
  "charyn-valley-of-castles.webp": "Долина замков",
  "dune.jpg": "Алтын-Эмель",
  "charyn-group-overlook.webp": "Гости в Чарынском каньоне",
};
const captions = {
  ...newPhotos,
  "charyn-shuttle-passenger.webp": [
    "По Чарынскому каньону",
    "A day in Charyn Canyon",
  ],
  "charyn-hiking-view.webp": ["На тропе в Чарыне", "On the Charyn trail"],
  "kolsai-sunset.webp": ["Вечер на Кольсае", "Evening at Kolsai Lake"],
  "charyn-trip-yurt-interior.webp": [
    "Внутри казахской юрты",
    "Inside a Kazakh yurt",
  ],
};
Object.entries(captions).forEach(([file, labels]) => {
  photos[file] = labels[0];
});
const english = {
  "charyn-river-panorama.webp": "Charyn Canyon",
  "kaindy.webp": "Lake Kaindy",
  "charyn-valley-of-castles.webp": "Valley of Castles",
  "dune.jpg": "Altyn-Emel",
  "charyn-group-overlook.webp": "Guests at Charyn Canyon",
};
export function photoLabel(file) {
  return t(photos[file] || "", captions[file]?.[1] || english[file] || "");
}
export const duration = (n) =>
  !n ? t("По согласованию", "By arrangement") : t(
    n === 1 ? "1 день" : n < 5 ? n + " дня" : n + " дней",
    n + (n === 1 ? " day" : " days"),
  );
export function Logo() {
  return (
    <a
      className="brand"
      href={t("/?lang=ru", "/?lang=en")}
      aria-label={t("Almaty Travel — главная", "Almaty Travel — home")}
    >
      <img src="/photos/mark.png" alt="" width="44" height="44" />
      <span>
        Almaty<span className="brand-light">Travel</span>
      </span>
    </a>
  );
}
export function Header() {
  const language = useLanguage();
  return (
    <header className="top">
      <div className="top-in">
        <Logo />
        <nav aria-label={t("Основная навигация", "Main navigation")}>
          <a href="#routes">{t("Маршруты", "Tours")}</a>
          <a href="#agency">{t("Об агентстве", "About us")}</a>
          <a href="#contacts">{t("Контакты", "Contact")}</a>
        </nav>
        <div className="top-actions">
          <button
            type="button"
            className="lang"
            onClick={changeLanguage}
            aria-label={t("Switch to English", "Переключить на русский")}
          >
            <Globe2 size={15} /> {language === "ru" ? "EN" : "RU"}
          </button>
          <a className="button nav-cta" href="#routes">
            {t("Выбрать тур", "Find a tour")} <ArrowUpRight size={17} />
          </a>
          <details className="mobile-menu">
            <summary aria-label={t("Меню", "Menu")}>
              <Menu size={20} />
            </summary>
            <div
              onClick={(e) =>
                e.currentTarget.parentElement.removeAttribute("open")
              }
            >
              <a href="#routes">{t("Маршруты", "Tours")}</a>
              <a href="#agency">{t("Об агентстве", "About us")}</a>
              <a href="#contacts">{t("Контакты", "Contact")}</a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
