import initialContent from "./initialContent.js";
import TravelLibrary from "./TravelLibrary.jsx";
import GuestStories from "./GuestStories.jsx";
import TripBuilder from "./TripBuilder.jsx";
import { useScrollReveal } from "./reveal.js";
import {
  priceLabel,
  splitPriceLabel,
  categoryName,
  matchesQuery,
  whatsappHref,
  itemSeason,
  useCurrency,
} from "./offer.js";
import { t as tr, useLanguage, localize } from "./locale.js";
import { useTheme } from "./theme.js";
import Planning from "./Planning.jsx";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  SlidersHorizontal,
  CalendarDays,
  Compass,
  Mail,
  MessageCircle,
  Heart,
  Search,
  RotateCcw,
} from "lucide-react";
import {
  Header,
  MobileDock,
  Logo,
  photoLabel,
  photoSrc,
  duration,
} from "./brand.jsx";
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

function withTransition(commit) {
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(() => flushSync(commit));
  } else {
    commit();
  }
}

function readSavedIds() {
  try {
    const raw = JSON.parse(localStorage.getItem("almaty-saved") || "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function Site() {
  const lang = useLanguage();
  useTheme();
  useCurrency();

  // Instant 0ms render from bundled seed + silent background sync from Supabase/API!
  const [items, setItems] = useState(initialContent),
    [days, setDays] = useState(0),
    [season, setSeason] = useState("all"),
    [view, setView] = useState(null),
    [savedIds, setSavedIds] = useState(readSavedIds),
    [metrics, setMetrics] = useState(allowed);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(9);

  useScrollReveal(`${lang}-${category}-${days}-${season}-${limit}`);

  useEffect(() => {
    request("content")
      .then((fresh) => {
        if (Array.isArray(fresh) && fresh.length) setItems(fresh);
      })
      .catch(() => {});
    return watchSections();
  }, []);

  function toggleSave(id) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("almaty-saved", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function open(kind, tour) {
    setView({ kind, tour });
    if (kind === "detail" && tour) log("tour_view", "detail", tour.id);
    if (kind === "compare" || kind === "saved") log("compare", "compare");
  }

  const [whatsappPhone, setWhatsappPhone] = useState("+7 707 940 17 55");
  useEffect(() => {
    request("settings")
      .then((value) => setWhatsappPhone("+" + value.phone))
      .catch(() => {});
  }, []);

  const home =
      localize(items?.find((t) => t.id === "home")) ||
      localize(initialContent[0]),
    tours = (items || initialContent)
      .filter((t) => t.id !== "home")
      .map(localize);

  function openById(id) {
    const found = tours.find((x) => x.id === id) || tours[0];
    if (found) open("detail", found);
  }

  const filtered = tours.filter((t) => {
    if (days && t.days !== days) return false;
    if (category && (t.listing?.category || "tour") !== category) return false;
    if (season === "winter" && itemSeason(t) !== "winter") return false;
    if (season === "summer" && itemSeason(t) === "winter") return false;
    return matchesQuery(t, query);
  });

  const savedTours = tours.filter((t) => savedIds.includes(t.id));
  const allCategories = Array.from(
    new Set(tours.map((t) => t.listing?.category || "tour")),
  );
  const allDays = [
    0,
    ...new Set(
      tours
        .map((t) => t.days)
        .filter(Boolean)
        .sort((a, b) => a - b),
    ),
  ];

  return (
    <>
      <a className="skip" href="#routes">
        {tr("К маршрутам", "Skip to tours")}
      </a>
      <Header
        savedCount={savedTours.length}
        onOpenSaved={() => open("saved")}
        onOpenMatch={() => open("match")}
      />

      <main>
        <section data-section="home">
          <ExpeditionHero
            home={home}
            season={season}
            onSeasonChange={(next) =>
              withTransition(() => {
                setSeason(next);
                setLimit(9);
              })
            }
            searchQuery={query}
            onSearchChange={(val) => {
              setQuery(val);
              setLimit(9);
            }}
            onMatch={() => open("match")}
            onOpenTourId={openById}
          />
        </section>

        <section
          id="routes"
          data-section="routes"
          className="catalogue-section wrap"
        >
          <div className="catalogue-head" data-reveal>
            <div>
              <span className="eyeline">
                01 · {tr("КАТАЛОГ НАПРАВЛЕНИЙ", "TOUR CATALOGUE")}
              </span>
              <h2>
                {tr(
                  "Маршруты и активный отдых из Алматы",
                  "Private Tours & Mountain Experiences",
                )}
              </h2>
            </div>
            <div className="catalogue-head-actions">
              <button
                type="button"
                className="outline"
                onClick={() => open("match")}
              >
                <Compass size={15} />{" "}
                {tr("Подобрать по пожеланиям", "Route matcher")}
              </button>
              <button
                type="button"
                className="outline"
                onClick={() => open("compare")}
                disabled={!filtered.length}
              >
                <SlidersHorizontal size={15} />{" "}
                {tr("Сравнить", "Compare")} ({filtered.length})
              </button>
            </div>
          </div>

          <div className="filter-toolbar" data-reveal>
            <div className="filter-search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                aria-label={tr("Найти место или маршрут", "Find a place or tour")}
                placeholder={tr(
                  "Поиск по локациям: Кольсай, Каинды, Чарын, Саты, бархан, юрта…",
                  "Search places: Kolsai, Kaindy, Charyn, Saty, dune, yurt…",
                )}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(9);
                }}
              />
            </div>

            <div
              className="category-tabs"
              role="group"
              aria-label={tr("Категория отдыха", "Experience category")}
            >
              <button
                type="button"
                aria-pressed={category === ""}
                onClick={() =>
                  withTransition(() => {
                    setCategory("");
                    setLimit(9);
                  })
                }
              >
                {tr("Все направления", "All")}
              </button>
              {allCategories.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={category === key}
                  onClick={() =>
                    withTransition(() => {
                      setCategory(key);
                      setLimit(9);
                    })
                  }
                >
                  {categoryName(key)}
                </button>
              ))}
            </div>

            <div className="filter-bottom-row">
              <div
                className="pills"
                role="group"
                aria-label={tr("Длительность", "Duration")}
              >
                {allDays.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={days === n}
                    onClick={() =>
                      withTransition(() => {
                        setDays(n);
                        setLimit(9);
                      })
                    }
                  >
                    {n ? duration(n) : tr("Любая длительность", "Any duration")}
                  </button>
                ))}
              </div>

              <div className="catalogue-meta">
                <span role="status" className="catalogue-count">
                  {tr("Доступно программ:", "Programmes:")}{" "}
                  <strong>{filtered.length}</strong>
                </span>
                {(query || category || days !== 0 || season !== "all") && (
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={() =>
                      withTransition(() => {
                        setQuery("");
                        setCategory("");
                        setDays(0);
                        setSeason("all");
                        setLimit(9);
                      })
                    }
                  >
                    <RotateCcw size={13} /> {tr("Сбросить", "Reset")}
                  </button>
                )}
              </div>
            </div>
          </div>

          {!filtered.length ? (
            <div className="empty-state">
              <h3>
                {tr(
                  "По этим параметрам точного совпадения нет",
                  "No exact match for these filters",
                )}
              </h3>
              <p>
                {tr(
                  "Сбросьте фильтр или напишите менеджеру — маршрут соберут индивидуально под ваши точки.",
                  "Reset filters or message our team for a tailored itinerary.",
                )}
              </p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setDays(0);
                    setSeason("all");
                    setLimit(9);
                  }}
                >
                  {tr("Показать все 34 программы", "Show all 34 programmes")}
                </button>
                <a
                  className="outline"
                  href={whatsappHref()}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={15} />{" "}
                  {tr("Написать в WhatsApp", "Ask on WhatsApp")}
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="cards-grid">
                {filtered.slice(0, limit).map((t, idx) => {
                  const isSaved = savedIds.includes(t.id);
                  const split4 = splitPriceLabel(t, 4);
                  return (
                    <article
                      className="tour-card"
                      key={t.id}
                      data-reveal
                      style={{ "--delay": `${(idx % 3) * 65}ms` }}
                    >
                      <div className="tour-card-media">
                        <button
                          type="button"
                          className="media-trigger"
                          onClick={() => open("detail", t)}
                          aria-label={t.title}
                        >
                          <img
                            src={photoSrc(t.photo)}
                            alt={photoLabel(t.photo) || t.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src =
                                "/photos/charyn-valley-of-castles.webp";
                            }}
                          />
                        </button>
                        <span className="duration-chip">
                          <CalendarDays size={12} /> {duration(t.days)}
                        </span>
                        <button
                          type="button"
                          className={
                            "card-heart" + (isSaved ? " is-saved" : "")
                          }
                          onClick={() => toggleSave(t.id)}
                          aria-label={
                            isSaved
                              ? tr("Убрать из избранного", "Remove from saved")
                              : tr("В избранное", "Save tour")
                          }
                        >
                          <Heart
                            size={16}
                            fill={isSaved ? "currentColor" : "none"}
                          />
                        </button>
                      </div>

                      <div className="tour-card-content">
                        <small className="tour-places">{t.places}</small>
                        <h3>
                          <button
                            type="button"
                            className="title-trigger"
                            onClick={() => open("detail", t)}
                          >
                            {t.title}
                          </button>
                        </h3>
                        <p className="tour-desc">{t.description}</p>

                        <div className="tour-price-row">
                          <div>
                            <strong className="offer-price">
                              {priceLabel(t)}
                            </strong>
                            {split4 && (
                              <small className="offer-split">{split4}</small>
                            )}
                          </div>
                        </div>

                        <div className="tour-card-actions">
                          <button
                            type="button"
                            className="outline card-detail-btn"
                            onClick={() => open("detail", t)}
                          >
                            {tr("Смотреть маршрут", "View route")}{" "}
                            <ArrowUpRight size={14} />
                          </button>
                          {t.id === "snow-school" ? (
                            <a
                              className="wa-inline-btn"
                              href="https://snow-school-uctk.onrender.com/"
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span>Snow School ↗</span>
                            </a>
                          ) : (
                            <a
                              className="wa-inline-btn"
                              href={whatsappHref(t)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                log("whatsapp_click", "routes", t.id)
                              }
                            >
                              <MessageCircle size={14} />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filtered.length > limit && (
                <div className="more-wrap">
                  <button
                    type="button"
                    className="outline more-offers"
                    onClick={() => setLimit(limit + 9)}
                  >
                    {tr("Показать ещё программы", "Load more programmes")} (
                    {filtered.length - limit})
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <TripBuilder
          tours={tours}
          onOpenDetail={(tour) => open("detail", tour)}
          onOpenRequest={(tour) => open("request", tour)}
        />

        <GuestStories onOpenTourId={openById} />

        <div className="wrap">
          <Planning />
          <TravelLibrary />
        </div>
      </main>

      {savedTours.length > 0 && (
        <div className="floating-shortlist">
          <button
            type="button"
            className="shortlist-btn"
            onClick={() => open("saved")}
          >
            <Heart size={15} fill="currentColor" />
            <span>
              {tr("Избранное:", "Saved:")} <strong>{savedTours.length}</strong>
            </span>
          </button>
        </div>
      )}

      <footer id="contacts" data-section="contacts">
        <div className="wrap footergrid">
          <div>
            <Logo />
            <p className="footer-tagline">
              {tr(
                "Индивидуальные путешествия и горные выезды из Алматы с 2011 года.",
                "Private overland journeys and mountain excursions from Almaty since 2011.",
              )}
            </p>
          </div>
          <div>
            <h3>{tr("Связаться с агентством", "Contact the agency")}</h3>
            <a href={whatsappHref()} target="_blank" rel="noreferrer">
              <MessageCircle size={15} /> {whatsappPhone} (WhatsApp)
            </a>
            <a href="mailto:kztravel@mail.ru">
              <Mail size={15} /> kztravel@mail.ru
            </a>
          </div>
          <div>
            <h3>{tr("Навигация и документы", "Links & Documents")}</h3>
            <a
              href="https://www.instagram.com/kazakhstan_travel/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram ↗
            </a>
            <a
              href="https://www.almaty-travel.kz/ru/offer/"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Условия бронирования ↗", "Booking terms ↗")}
            </a>
            <a
              href="https://snow-school-uctk.onrender.com/"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Партнёр · Almaty Snow School ↗", "Partner · Almaty Snow School ↗")}
            </a>
            <a href="#travel-guide">
              {tr("Фотоархив (22 альбома)", "Photo archive (22 albums)")}
            </a>
            <a href="/editor">
              {tr("Вход для сотрудников", "Staff sign in")}
            </a>
          </div>
        </div>
        <div className="wrap bottom">
          <small>
            {tr(
              "© Kazakhstan Travel Agency · Фотографии из экспедиционного архива агентства",
              "© Kazakhstan Travel Agency · Documentary photography from agency expeditions",
            )}
          </small>
          <label className="consent-label">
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
              "Анонимная статистика посещения",
              "Allow anonymous session metrics",
            )}
          </label>
        </div>
      </footer>

      <MobileDock
        savedCount={savedTours.length}
        onOpenSaved={() => open("saved")}
        onOpenMatch={() => open("match")}
      />

      {view && (
        <TripDialog
          view={view}
          tours={
            view.kind === "saved"
              ? savedTours
              : view.kind === "compare"
                ? filtered
                : tours
          }
          savedIds={savedIds}
          onToggleSave={toggleSave}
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
