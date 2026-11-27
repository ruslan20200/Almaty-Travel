import newPhotos from "./catalogue-photos.json";
import { t, useLanguage, changeLanguage } from "./locale.js";
import { useTheme, toggleTheme } from "./theme.js";
import { useCurrency, toggleCurrency, whatsappHref } from "./offer.js";
import React, { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Globe2,
  Menu,
  Sun,
  Moon,
  Compass,
  SlidersHorizontal,
  MapPin,
  Heart,
  MessageCircle,
} from "lucide-react";

export const photos = {
  "charyn-river-panorama.webp": "Чарынский каньон",
  "kaindy.webp": "Озеро Каинды",
  "charyn-valley-of-castles.webp": "Долина замков",
  "dune.jpg": "Алтын-Эмель",
  "charyn-group-overlook.webp": "Гости в Чарынском каньоне",
  "joy-friends.jpg": "Друзья на Шымбулаке",
  "joy-snowboarder.jpg": "Улыбка на горном склоне",
  "joy-snow-laugh.jpg": "Зимние эмоции в горах Алматы",
  "joy-pilot.webp": "Пилот вертолётного тура",
  "joy-horse-girl.webp": "Конные прогулки у гор",
  "charyn-eagle-handler.webp": "Беркутчи в Чарынском каньоне",
  "charyn-travellers.webp": "Путешественники среди скал Чарына",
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
  "joy-friends.jpg": ["Друзья на Шымбулаке", "Friends at Shymbulak"],
  "joy-snowboarder.jpg": ["Улыбка на горном склоне", "Smiling on the slope"],
  "joy-snow-laugh.jpg": [
    "Зимняя радость в горах",
    "Winter joy in the mountains",
  ],
  "joy-pilot.webp": ["В кабине вертолёта", "In the helicopter cockpit"],
  "joy-horse-girl.webp": [
    "Конный тур в предгорьях",
    "Horse riding in the foothills",
  ],
  "charyn-eagle-handler.webp": [
    "Беркутчи в Чарынском каньоне",
    "Golden eagle hunter in Charyn",
  ],
  "charyn-travellers.webp": [
    "Группа у скал Чарына",
    "Travellers by Charyn cliffs",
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

export function photoSrc(file) {
  if (!file) return "/photos/charyn-valley-of-castles.webp";
  if (file.startsWith("data:image/") || file.startsWith("/") || file.startsWith("http"))
    return file;
  return "/photos/" + file;
}

export function photoLabel(file) {
  if (file && file.startsWith("data:image/")) {
    return t("Загруженное фото агентства", "Uploaded agency photo");
  }
  return t(photos[file] || "", captions[file]?.[1] || english[file] || "");
}

export const duration = (n) =>
  !n
    ? t("По согласованию", "Flexible")
    : t(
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
      <span className="brand-mark">
        <img src="/photos/mark.png" alt="" width="38" height="38" />
      </span>
      <span className="brand-text">
        <span className="brand-word">
          Almaty<span className="brand-light">Travel</span>
        </span>
        <small className="brand-sub">Kazakhstan Travel · 2011</small>
      </span>
    </a>
  );
}

export function Header({ savedCount = 0, onOpenSaved, onOpenMatch }) {
  const language = useLanguage();
  const { isDark, isSystem } = useTheme();
  const curr = useCurrency();
  const headerRef = useRef(null);

  useEffect(() => {
    if (
      typeof CSS !== "undefined" &&
      CSS.supports("(animation-timeline: scroll()) and (animation-range: 0% 100%)")
    ) {
      return;
    }
    const onScroll = () => {
      if (!headerRef.current) return;
      headerRef.current.dataset.scrolled =
        window.scrollY > 24 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={headerRef} className="top">
      <div className="top-in">
        <Logo />
        <nav aria-label={t("Основная навигация", "Main navigation")}>
          <a href="#routes">{t("Маршруты", "Tours")}</a>
          <a href="#trip-builder">{t("Планировщик", "Planner")}</a>
          <a href="#guest-stories">{t("Истории гостей", "Stories")}</a>
          <a href="#travel-guide">{t("Фотоархив", "Archive")}</a>
          <a href="#contacts">{t("Контакты", "Contact")}</a>
        </nav>
        <div className="top-actions">
          <button
            type="button"
            className="icon-pill currency-pill"
            onClick={toggleCurrency}
            aria-label={t("Переключить валюту", "Switch currency")}
            title={t("Валюта расчёта: ₸ / $", "Currency: KZT / USD")}
          >
            <span>{curr === "KZT" ? "₸" : "$"}</span>
            <span className="currency-code">{curr}</span>
          </button>
          <button
            type="button"
            className="icon-pill lang"
            onClick={changeLanguage}
            aria-label={t("Switch to English", "Переключить на русский")}
          >
            <Globe2 size={14} /> {language === "ru" ? "EN" : "RU"}
          </button>
          <button
            type="button"
            className="icon-pill theme-btn"
            onClick={toggleTheme}
            aria-label={
              isDark
                ? t("Включить светлую тему", "Switch to light theme")
                : t("Включить тёмную тему", "Switch to dark theme")
            }
            title={
              isSystem
                ? t("Тема устройства (нажмите для смены)", "Device theme")
                : t("Ручной режим темы", "Manual theme")
            }
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
            <span className="theme-label">
              {isDark ? t("День", "Light") : t("Ночь", "Dark")}
            </span>
          </button>
          {savedCount > 0 && (
            <button
              type="button"
              className="icon-pill saved-pill"
              onClick={onOpenSaved}
              aria-label={t("Избранные маршруты", "Saved tours")}
            >
              <Heart size={14} fill="currentColor" />
              <span>{savedCount}</span>
            </button>
          )}
          <a className="button nav-cta" href="#routes">
            {t("Маршруты", "Explore")} <ArrowUpRight size={15} />
          </a>
          <details className="mobile-menu">
            <summary aria-label={t("Меню", "Menu")}>
              <Menu size={19} />
            </summary>
            <div
              className="mobile-popover"
              onClick={(e) => {
                if (e.target.closest("a,button")) {
                  e.currentTarget.parentElement.removeAttribute("open");
                }
              }}
            >
              <a href="#routes">{t("Все 34 маршрута", "All 34 tours")}</a>
              <a href="#trip-builder">
                {t("Планировщик маршрута", "Route planner")}
              </a>
              <a href="#guest-stories">
                {t("Истории гостей", "Guest stories")}
              </a>
              <a href="#travel-guide">
                {t("22 фотоальбома", "22 photo albums")}
              </a>
              <a href="#contacts">{t("Контакты и адрес", "Contacts")}</a>
              <button
                type="button"
                className="link"
                onClick={toggleCurrency}
              >
                {t("Валюта:", "Currency:")}{" "}
                {curr === "KZT" ? "₸ KZT → $ USD" : "$ USD → ₸ KZT"}
              </button>
              {onOpenMatch && (
                <button type="button" className="link" onClick={onOpenMatch}>
                  <MapPin size={14} />{" "}
                  {t("Подбор по пожеланиям", "Custom route finder")}
                </button>
              )}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function MobileDock({ savedCount, onOpenSaved, onOpenMatch }) {
  return (
    <nav
      className="mobile-dock"
      aria-label={t("Быстрые действия", "Quick actions")}
    >
      <a href="#routes" className="dock-item">
        <Compass size={18} />
        <span>{t("Туры", "Tours")}</span>
      </a>
      <a href="#trip-builder" className="dock-item">
        <SlidersHorizontal size={18} />
        <span>{t("План", "Plan")}</span>
      </a>
      <button type="button" className="dock-item" onClick={onOpenMatch}>
        <MapPin size={18} />
        <span>{t("Подбор", "Match")}</span>
      </button>
      <button type="button" className="dock-item" onClick={onOpenSaved}>
        <Heart size={18} fill={savedCount ? "currentColor" : "none"} />
        <span>
          {t("Избранное", "Saved")}
          {savedCount ? ` (${savedCount})` : ""}
        </span>
      </button>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noreferrer"
        className="dock-item dock-wa"
      >
        <MessageCircle size={18} />
        <span>WhatsApp</span>
      </a>
    </nav>
  );
}
