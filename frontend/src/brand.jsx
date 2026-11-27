import React from "react";
import { ArrowUpRight, Globe2, Menu } from "lucide-react";
export const photos = {
  "charyn-river-panorama.webp": "Чарынский каньон",
  "kaindy.webp": "Озеро Каинды",
  "charyn-valley-of-castles.webp": "Долина замков",
  "dune.jpg": "Алтын-Эмель",
  "charyn-group-overlook.webp": "Гости в Чарынском каньоне",
};
export const duration = (n) =>
  n === 1 ? "1 день" : n < 5 ? n + " дня" : n + " дней";
export function Logo() {
  return (
    <a className="brand" href="/" aria-label="Almaty Travel — главная">
      <img src="/photos/mark.png" alt="" width="44" height="44" />
      <span>
        Almaty<span className="brand-light">Travel</span>
      </span>
    </a>
  );
}
export function Header() {
  return (
    <header className="top">
      <div className="top-in">
        <Logo />
        <nav aria-label="Основная навигация">
          <a href="#routes">Маршруты</a>
          <a href="#agency">Об агентстве</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <div className="top-actions">
          <a
            className="lang"
            href="https://www.almaty-travel.kz/en/"
            aria-label="English version at the agency website"
          >
            <Globe2 size={15} /> EN
          </a>
          <a className="button nav-cta" href="#routes">
            Выбрать тур <ArrowUpRight size={17} />
          </a>
          <details className="mobile-menu">
            <summary aria-label="Меню">
              <Menu size={20} />
            </summary>
            <div
              onClick={(e) =>
                e.currentTarget.parentElement.removeAttribute("open")
              }
            >
              <a href="#routes">Маршруты</a>
              <a href="#agency">Об агентстве</a>
              <a href="#contacts">Контакты</a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
