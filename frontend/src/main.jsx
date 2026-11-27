import develop from "./vendor/taste/moment.js";
import * as motion from "./vendor/taste/lib.js";
import "./vendor/taste/moment.css";
import "./vendor/taste/motion.css";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  MapPin,
  CalendarDays,
  Compass,
  MountainSnow,
  Route,
  CarFront,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Header, Logo, photos, duration } from "./brand.jsx";
import { request } from "./api.js";
import TripDialog from "./TripDialog.jsx";
import Editor from "./Editor.jsx";
import { watchSections, log, allowed } from "./tracking.js";
import "@fontsource-variable/inter";

import "@fontsource/cormorant-garamond/cyrillic-600-italic.css";
import "./site.css";

import ExpeditionHero from "./ExpeditionHero.jsx";
import "./expedition.css";
import { flushSync } from "react-dom";
function switchDays(commit) {
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(() => flushSync(commit));
  } else commit();
}
function Agency() {
  const picture = React.useRef(null);
  useEffect(() => {
    const effect = develop(picture.current, { look: "film" }, motion);
    return () => effect.destroy?.();
  }, []);
  return (
    <section id="agency" data-section="agency" className="agency">
      <div
        ref={picture}
        className="agency-photo"
        data-moment="picture-develops"
      >
        <img
          src="/photos/charyn-group-overlook.webp"
          loading="lazy"
          alt="Группа путешественников на смотровой площадке Чарынского каньона"
        />
        <div className="guest-snapshot">
          <img
            src="/photos/guests.webp"
            alt="Улыбающиеся гости на Шымбулаке"
            loading="lazy"
          />
        </div>
      </div>
      <div>
        <span className="eyeline">Kazakhstan Travel Agency</span>
        <h2>В дороге с 2011 года</h2>
        <p>
          Гид встречает вас у отеля в Алматы. В машине — только ваша компания.
          Можно заранее обсудить, сколько пройти пешком и где остановиться
          подольше.
        </p>
        <p>
          В ноябре гости из Германии выбрали пешие прогулки, и агентство
          построило поездку вокруг хайкинга.
        </p>
        <a
          className="link"
          href="https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/"
          target="_blank"
          rel="noreferrer"
        >
          История поездки <ArrowUpRight size={16} />
        </a>
        <a
          className="link"
          href="https://maps.app.goo.gl/5MTxgYuDsBBvLiHL9"
          target="_blank"
          rel="noreferrer"
        >
          Отзывы гостей <ArrowUpRight size={16} />
        </a>
        <p>
          <a className="outline" href="#routes">
            Выбрать маршрут <ArrowRight size={16} />
          </a>
        </p>
      </div>
    </section>
  );
}
function Site() {
  const [items, setItems] = useState(null),
    [error, setError] = useState(""),
    [days, setDays] = useState(0),
    [view, setView] = useState(null),
    [metrics, setMetrics] = useState(allowed);
  useEffect(() => {
    request("content")
      .then(setItems)
      .catch((e) => setError(e.message));
    return watchSections();
  }, []);
  function open(kind, tour) {
    setView({ kind, tour });
    if (kind === "detail") log("tour_view", "detail", tour.id);
    if (kind === "compare") log("compare", "compare");
  }
  const home = items?.find((t) => t.id === "home"),
    tours = items?.filter((t) => t.id !== "home") || [];
  return (
    <>
      <a className="skip" href="#routes">
        К маршрутам
      </a>
      <Header />
      {error ? (
        <p role="alert">
          {error} <button onClick={() => location.reload()}>Повторить</button>
        </p>
      ) : !items ? (
        <p>Загружаем маршруты…</p>
      ) : (
        <main>
          <section className="intro" data-section="home">
            <ExpeditionHero home={home} onMatch={() => open("match")} />
            <div className="facts">
              <div>
                <CarFront /> Свой внедорожник 4×4
              </div>
              <div>
                <Compass /> Личный гид-водитель
              </div>
              <div>
                <MapPin /> Выезд из вашего отеля
              </div>
            </div>
          </section>
          <section id="routes" data-section="routes" className="routes wrap">
            <div className="section-top">
              <div>
                <h2>Маршруты из Алматы</h2>
              </div>
              <button className="outline" onClick={() => open("compare")}>
                <SlidersHorizontal size={16} /> Сравнить туры
              </button>
            </div>
            <div className="filters">
              <div className="pills">
                {[
                  0,
                  ...new Set(tours.map((t) => t.days).sort((a, b) => a - b)),
                ].map((n) => (
                  <button
                    key={n}
                    aria-pressed={days === n}
                    onClick={() => switchDays(() => setDays(n))}
                  >
                    {n ? duration(n) : "Все маршруты"}
                  </button>
                ))}
              </div>
              <button className="link" onClick={() => open("match")}>
                <Sparkles size={16} /> Подбор по пожеланиям
              </button>
            </div>
            <div className="cards">
              {tours
                .filter((t) => !days || t.days === days)
                .map((t) => (
                  <button
                    key={t.id}
                    className="trip-card"
                    style={{ viewTransitionName: "card-" + t.id }}
                    onClick={() => open("detail", t)}
                  >
                    <div className="trip-image">
                      <img
                        src={"/photos/" + t.photo}
                        alt={photos[t.photo]}
                        loading="lazy"
                      />
                      <span>
                        <CalendarDays size={14} /> {duration(t.days)}
                      </span>
                    </div>
                    <div className="trip-info">
                      <div>
                        <small>{t.places}</small>
                        <h3>{t.title}</h3>
                      </div>
                      <ArrowUpRight size={22} />
                    </div>
                  </button>
                ))}
            </div>
          </section>
          <div className="wrap">
            <Agency />
          </div>
        </main>
      )}
      <footer id="contacts" data-section="contacts">
        <div className="wrap footergrid">
          <div>
            <Logo />
            <p>Частные путешествия по Казахстану</p>
          </div>
          <div>
            <h3>Связаться с агентством</h3>
            <a href="https://wa.me/77775259885">
              <MessageCircle size={16} /> +7 777 525 98 85
            </a>
            <a href="mailto:kztravel@mail.ru">
              <Mail size={16} /> kztravel@mail.ru
            </a>
          </div>
          <div>
            <h3>Информация</h3>
            <a href="https://www.instagram.com/kazakhstan_travel/">
              Instagram ↗
            </a>
            <a href="https://www.almaty-travel.kz/ru/offer/">
              Условия бронирования ↗
            </a>
            <a href="/editor">Кабинет агентства</a>
          </div>
        </div>
        <div className="wrap bottom">
          <small>Фотографии · Kazakhstan Travel Agency</small>
          <label>
            <input
              type="checkbox"
              checked={metrics}
              onChange={(e) => {
                const yes = e.target.checked;
                sessionStorage.setItem("metrics", yes ? "yes" : "no");
                setMetrics(yes);
                if (yes) log("page_view", "contacts");
                else sessionStorage.removeItem("visit");
              }}
            />{" "}
            Разрешить анонимную статистику этой вкладки
          </label>
        </div>
      </footer>
      {view && (
        <TripDialog
          view={view}
          tours={tours}
          open={open}
          close={() => setView(null)}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  location.pathname.replace(/\/$/, "") === "/editor" ? <Editor /> : <Site />,
);
