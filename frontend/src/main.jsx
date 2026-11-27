import TravelLibrary from "./TravelLibrary.jsx";
import GuestStories from "./GuestStories.jsx";
import TripBuilder from "./TripBuilder.jsx";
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
import "./vendor/taste/moment.css";
import "./vendor/taste/motion.css";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  SlidersHorizontal,
  CalendarDays,
  Sparkles,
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
  useLanguage();
  useTheme();
  useCurrency();

  const [items, setItems] = useState(null),
    [error, setError] = useState(""),
    [days, setDays] = useState(0),
    [season, setSeason] = useState("all"),
    [view, setView] = useState(null),
    [savedIds, setSavedIds] = useState(readSavedIds),
    [metrics, setMetrics] = useState(allowed);

  useEffect(() => {
    request("content")
      .then(setItems)
      .catch((e) => setError(e.message));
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

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(9);

  const home = localize(items?.find((t) => t.id === "home")),
    tours = items?.filter((t) => t.id !== "home").map(localize) || [];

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

      {error ? (
        <div className="wrap status-banner" role="alert">
          <p>{error}</p>
          <button className="button" onClick={() => location.reload()}>
            {tr("Повторить", "Try again")}
          </button>
        </div>
      ) : !items ? (
        <div className="wrap loading-shell">
          <div className="skeleton-hero" />
          <p>{tr("Загружаем маршруты Алматы…", "Loading Almaty journeys…")}</p>
        </div>
      ) : (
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

          <section id="routes" data-section="routes" className="catalogue-section wrap">
            <div className="catalogue-head">
              <div>
                <span className="eyeline">
                  {tr("Каталог впечатлений", "Curated Catalogue")}
                </span>
                <h2>
                  {tr("Маршруты и активный отдых", "Tours & Mountain Experiences")}
                </h2>
              </div>
              <div className="catalogue-head-actions">
                <button
                  type="button"
                  className="outline"
                  onClick={() => open("match")}
                >
                  <Sparkles size={16} />{" "}
                  {tr("Подбор по пожеланиям", "AI Tour Finder")}
                </button>
                <button
                  type="button"
                  className="outline"
                  onClick={() => open("compare")}
                  disabled={!filtered.length}
                >
                  <SlidersHorizontal size={16} />{" "}
                  {tr("Сравнить", "Compare")} ({filtered.length})
                </button>
              </div>
            </div>

            <div className="filter-toolbar">
              <div className="filter-search-box">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  aria-label={tr("Найти место или маршрут", "Find a place or tour")}
                  placeholder={tr(
                    "Поиск: Кольсай, Каинды, Чарын, Саты, бархан, юрта…",
                    "Search: Kolsai, Kaindy, Charyn, Saty, dune, yurt…",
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
                    {tr("Найдено программ:", "Experiences found:")}{" "}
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
                      <RotateCcw size={14} />{" "}
                      {tr("Сбросить", "Reset")}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {!filtered.length ? (
              <div className="empty-state">
                <h3>
                  {tr(
                    "По этим фильтрам пока нет точного маршрута",
                    "No exact tour matches those filters",
                  )}
                </h3>
                <p>
                  {tr(
                    "Сбросьте фильтр или напишите менеджеру — мы соберём индивидуальный выезд под ваши точки.",
                    "Reset filters or message our team — we build custom itineraries on request.",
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
                    {tr("Показать все 34 маршрута", "Show all 34 tours")}
                  </button>
                  <a
                    className="outline"
                    href={whatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={16} />{" "}
                    {tr("Написать в WhatsApp", "Ask on WhatsApp")}
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="cards-grid">
                  {filtered.slice(0, limit).map((t) => {
                    const isSaved = savedIds.includes(t.id);
                    const split4 = splitPriceLabel(t, 4);
                    return (
                      <article
                        className="tour-card"
                        key={t.id}
                        style={{ viewTransitionName: "card-" + t.id }}
                      >
                        <div className="tour-card-media">
                          <button
                            type="button"
                            className="media-trigger"
                            onClick={() => open("detail", t)}
                            aria-label={t.title}
                          >
                            <img
                              src={"/photos/" + t.photo}
                              alt={photoLabel(t.photo)}
                              loading="lazy"
                            />
                          </button>
                          <span className="duration-chip">
                            <CalendarDays size={13} /> {duration(t.days)}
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
                              size={17}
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
                              {tr("Программа", "Itinerary")}{" "}
                              <ArrowUpRight size={15} />
                            </button>
                            <a
                              className="wa-inline-btn"
                              href={whatsappHref(t)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                log("whatsapp_click", "routes", t.id)
                              }
                            >
                              <MessageCircle size={15} />
                              <span>WhatsApp</span>
                            </a>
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
                      className="button more-offers"
                      onClick={() => setLimit(limit + 9)}
                    >
                      {tr("Показать ещё маршруты", "Show more tours")} (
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
      )}

      {savedTours.length > 0 && (
        <div className="floating-shortlist">
          <button
            type="button"
            className="shortlist-btn"
            onClick={() => open("saved")}
          >
            <Heart size={16} fill="currentColor" />
            <span>
              {tr("Избранное для сравнения:", "Saved to compare:")}{" "}
              <strong>{savedTours.length}</strong>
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
                "Частные туры из Алматы на внедорожниках 4×4. Счастливые гости, настоящие маршруты и забота с первой минуты.",
                "Private 4×4 tours from Almaty. Joyful guests, authentic routes, and personal care from hotel pickup to return.",
              )}
            </p>
          </div>
          <div>
            <h3>{tr("Связаться с агентством", "Contact the agency")}</h3>
            <a href={whatsappHref()} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> {whatsappPhone} (WhatsApp)
            </a>
            <a href="mailto:kztravel@mail.ru">
              <Mail size={16} /> kztravel@mail.ru
            </a>
          </div>
          <div>
            <h3>{tr("Разделы и документы", "Links & Resources")}</h3>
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
            <a href="#travel-guide">
              {tr("Путеводитель и 22 фотоальбома", "Travel guide & 22 albums")}
            </a>
            <a href="/editor">
              {tr("Кабинет агентства", "Agency staff dashboard")}
            </a>
          </div>
        </div>
        <div className="wrap bottom">
          <small>
            {tr(
              "© Kazakhstan Travel Agency · Все фотографии — реальные съёмки агентства (без ИИ)",
              "© Kazakhstan Travel Agency · 100% authentic agency photography (no AI images)",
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
              "Разрешить анонимную статистику этой вкладки",
              "Allow anonymous analytics in this tab",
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
