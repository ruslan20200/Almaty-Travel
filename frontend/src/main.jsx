import TravelLibrary from "./TravelLibrary.jsx";
import {
  priceLabel,
  categoryName,
  matchesQuery,
  whatsappHref,
} from "./offer.js";
import { t as tr, useLanguage, localize } from "./locale.js";
import Planning from "./Planning.jsx";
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
import { Header, Logo, photoLabel, duration } from "./brand.jsx";
import { request } from "./api.js";
import TripDialog from "./TripDialog.jsx";
import Editor from "./Editor.jsx";
import { watchSections, log, allowed } from "./tracking.js";
import "@fontsource-variable/inter";

import "@fontsource/cormorant-garamond/cyrillic-600-italic.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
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
          src="/photos/charyn-shuttle-passenger.webp"
          srcSet="/photos/charyn-shuttle-passenger-small.webp 480w, /photos/charyn-shuttle-passenger.webp 1200w"
          sizes="(max-width: 680px) 92vw, 44vw"
          loading="lazy"
          alt={tr(
            "Улыбающийся гость в открытой машине на экскурсии по Чарыну",
            "A smiling guest riding through Charyn Canyon",
          )}
        />
      </div>
      <div>
        <span className="eyeline">Kazakhstan Travel Agency</span>
        <h2>{tr("В дороге с 2011 года", "On the road since 2011")}</h2>
        <p>
          {tr(
            "Гид встречает вас у отеля в Алматы. В машине — только ваша компания. Можно заранее обсудить, сколько пройти пешком и где остановиться подольше.",
            "Your guide meets you at your hotel in Almaty. The vehicle is just for your group. Before you leave, discuss how far you want to walk and where you would like to linger.",
          )}
        </p>
        <p>
          {tr(
            "В ноябре гости из Германии выбрали пешие прогулки, и агентство построило поездку вокруг хайкинга.",
            "When guests from Germany asked for more time on foot in November, the agency planned their trip around hiking.",
          )}
        </p>
        <a
          className="link"
          href="https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/"
          target="_blank"
          rel="noreferrer"
        >
          {tr("История поездки", "Read their story")} <ArrowUpRight size={16} />
        </a>
        <a
          className="link"
          href="https://maps.app.goo.gl/5MTxgYuDsBBvLiHL9"
          target="_blank"
          rel="noreferrer"
        >
          {tr("Отзывы гостей", "Guest reviews")} <ArrowUpRight size={16} />
        </a>
        <p>
          <a className="outline" href="#routes">
            {tr("Выбрать маршрут", "Choose a route")} <ArrowRight size={16} />
          </a>
        </p>
      </div>
    </section>
  );
}
function Site() {
  useLanguage();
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
  const [whatsappPhone, setWhatsappPhone] = useState("+7 707 940 17 55");
  useEffect(() => {
    request("settings")
      .then((value) => setWhatsappPhone("+" + value.phone))
      .catch(() => {});
  }, []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(6);
  const home = localize(items?.find((t) => t.id === "home")),
    tours = items?.filter((t) => t.id !== "home").map(localize) || [];
  const filtered = tours.filter(
    (t) =>
      (!days || t.days === days) &&
      (!category || (t.listing?.category || "tour") === category) &&
      matchesQuery(t, query),
  );
  return (
    <>
      <a className="skip" href="#routes">
        {tr("К маршрутам", "Skip to tours")}
      </a>
      <Header />
      {error ? (
        <p role="alert">
          {error}{" "}
          <button onClick={() => location.reload()}>
            {tr("Повторить", "Try again")}
          </button>
        </p>
      ) : !items ? (
        <p>{tr("Загружаем маршруты…", "Loading tours…")}</p>
      ) : (
        <main>
          <section className="intro" data-section="home">
            <ExpeditionHero home={home} onMatch={() => open("match")} />
            <div className="facts">
              <div>
                <CarFront /> {tr("Свой внедорожник 4×4", "Private 4×4 vehicle")}
              </div>
              <div>
                <Compass /> {tr("Личный гид-водитель", "Personal guide-driver")}
              </div>
              <div>
                <MapPin /> {tr("Выезд из вашего отеля", "Hotel pickup")}
              </div>
            </div>
          </section>
          <section id="routes" data-section="routes" className="routes wrap">
            <div className="route-index">
              <div className="section-top">
                <div>
                  <h2>{tr("Маршруты из Алматы", "Tours from Almaty")}</h2>
                </div>
                <button
                  className="outline"
                  onClick={() => open("compare")}
                  disabled={!filtered.length}
                >
                  <SlidersHorizontal size={16} />{" "}
                  {tr("Сравнить туры", "Compare tours")}
                </button>
              </div>
              <div className="filters">
                <label className="catalogue-field">
                  {tr("Найти место или маршрут", "Find a place or tour")}
                  <input
                    type="search"
                    placeholder={tr("Например, Кольсай", "For example, Kolsai")}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setLimit(6);
                    }}
                  />
                </label>
                <label className="catalogue-field">
                  {tr("Вид поездки", "Experience type")}
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setLimit(6);
                    }}
                  >
                    <option value="">
                      {tr("Все направления", "All experiences")}
                    </option>
                    {Array.from(
                      new Set(tours.map((t) => t.listing?.category || "tour")),
                    ).map((key) => (
                      <option key={key} value={key}>
                        {categoryName(key)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="pills">
                  {[
                    0,
                    ...new Set(
                      tours
                        .map((t) => t.days)
                        .filter(Boolean)
                        .sort((a, b) => a - b),
                    ),
                  ].map((n) => (
                    <button
                      key={n}
                      aria-pressed={days === n}
                      onClick={(event) => {
                        const section = event.currentTarget.closest("#routes");
                        if (section.getBoundingClientRect().top < 0) {
                          section.scrollIntoView({
                            block: "start",
                            behavior: "instant",
                          });
                        }
                        switchDays(() => {
                          setDays(n);
                          setLimit(6);
                        });
                      }}
                    >
                      {n ? duration(n) : tr("Все маршруты", "All tours")}
                    </button>
                  ))}
                </div>
                <button className="link" onClick={() => open("match")}>
                  <Sparkles size={16} />{" "}
                  {tr("Подбор по пожеланиям", "Find a tour for me")}
                </button>
              </div>
            </div>
            <div className="cards">
              <p role="status" className="catalogue-count">
                {tr("Найдено вариантов", "Matching experiences")} ·{" "}
                {filtered.length}
              </p>
              {filtered.slice(0, limit).map((t) => (
                <div className="catalogue-entry" key={t.id}>
                  <button
                    className="trip-card"
                    style={{ viewTransitionName: "card-" + t.id }}
                    onClick={() => open("detail", t)}
                  >
                    <div className="trip-image">
                      <img
                        src={"/photos/" + t.photo}
                        alt={photoLabel(t.photo)}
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
                        <p>{t.description}</p>
                        <strong className="offer-price">{priceLabel(t)}</strong>
                      </div>
                      <ArrowUpRight size={22} />
                    </div>
                  </button>
                  <a
                    className="link direct-whatsapp"
                    href={whatsappHref(t)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => log("whatsapp_click", "routes", t.id)}
                  >
                    <MessageCircle size={16} />
                    {tr("Спросить в WhatsApp", "Ask on WhatsApp")}{" "}
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              ))}
              {filtered.length > limit && (
                <button
                  className="outline more-offers"
                  onClick={() => setLimit(limit + 6)}
                >
                  {tr("Показать ещё", "Show more")}
                </button>
              )}
              {!filtered.length && (
                <button
                  className="link"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setDays(0);
                    setLimit(6);
                  }}
                >
                  {tr("Сбросить фильтры", "Reset filters")}
                </button>
              )}
            </div>
          </section>
          <div className="wrap">
            <Agency />
            <Planning />
            <TravelLibrary />
          </div>
        </main>
      )}
      <footer id="contacts" data-section="contacts">
        <div className="wrap footergrid">
          <div>
            <Logo />
            <p>
              {tr(
                "Частные путешествия по Казахстану",
                "Private journeys across Kazakhstan",
              )}
            </p>
          </div>
          <div>
            <h3>{tr("Связаться с агентством", "Contact the agency")}</h3>
            <a href={whatsappHref()}>
              <MessageCircle size={16} /> {whatsappPhone}
            </a>
            <a href="mailto:kztravel@mail.ru">
              <Mail size={16} /> kztravel@mail.ru
            </a>
          </div>
          <div>
            <h3>{tr("Информация", "Information")}</h3>
            <a href="https://www.instagram.com/kazakhstan_travel/">
              Instagram ↗
            </a>
            <a href="https://www.almaty-travel.kz/ru/offer/">
              {tr("Условия бронирования ↗", "Booking terms (RU) ↗")}
            </a>
            <a href="#travel-guide">
              {tr("Путеводитель и фотоальбомы", "Travel guide and albums")}
            </a>
            <a href="/editor">
              {tr("Кабинет агентства", "Agency staff access")}
            </a>
          </div>
        </div>
        <div className="wrap bottom">
          <small>
            {tr(
              "Фотографии · Kazakhstan Travel Agency",
              "Photography · Kazakhstan Travel Agency",
            )}
          </small>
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
            {tr(
              "Разрешить анонимную статистику этой вкладки",
              "Allow anonymous analytics in this tab",
            )}
          </label>
        </div>
      </footer>
      {view && (
        <TripDialog
          view={view}
          tours={view.kind === "compare" ? filtered : tours}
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
