import React, { useState } from "react";
import {
  ArrowRight,
  MapPin,
  Sun,
  Snowflake,
  Star,
  Search,
  ShieldCheck,
  CarFront,
} from "lucide-react";
import { t } from "./locale.js";
import { photoSrc } from "./brand.jsx";

const HERO_STORIES = [
  {
    id: "charyn-joy",
    photo: "/photos/charyn-shuttle-passenger.webp",
    season: "summer",
    tourId: "overnight",
    placeRu: "Долина замков · Чарынский каньон",
    placeEn: "Valley of Castles · Charyn Canyon",
    quoteRu:
      "«Никаких автобусов и спешки — остановились именно там, где захотели снимать»",
    quoteEn:
      "“No tour buses or rush — we stopped right where we wanted photographs”",
    guestRu: "Индивидуальный выезд на 4×4",
    guestEn: "Private 4×4 tour",
    pos: "50% 24%",
  },
  {
    id: "shymbulak-friends",
    photo: "/photos/joy-friends.jpg",
    season: "winter",
    tourId: "shymbulak",
    placeRu: "Шымбулак · 2260 м над уровнем моря",
    placeEn: "Shymbulak · 2,260 m elevation",
    quoteRu:
      "«Сорок минут от отеля в Алматы — и мы уже с друзьями среди снежных вершин»",
    quoteEn:
      "“Forty minutes from our hotel in Almaty and we were up in the snow with friends”",
    guestRu: "Зимняя поездка в горы",
    guestEn: "Winter mountain day",
    pos: "50% 20%",
  },
  {
    id: "snow-laugh",
    photo: "/photos/joy-snow-laugh.jpg",
    season: "winter",
    tourId: "snow-school",
    placeRu: "Заилийский Алатау · Зимний сезон",
    placeEn: "Trans-Ili Alatau · Winter season",
    quoteRu:
      "«Утром забрали у дверей, помогли со снаряжением — день прошёл на одном дыхании»",
    quoteEn:
      "“Picked up at the door, fitted gear smoothly — the whole day felt effortless”",
    guestRu: "Горные лыжи и сноуборд",
    guestEn: "Ski & snowboard experience",
    pos: "50% 22%",
  },
  {
    id: "sky-pilot",
    photo: "/photos/joy-pilot.webp",
    season: "all",
    tourId: "helicopter",
    placeRu: "Ледники Алатау · Обзорный вылет",
    placeEn: "Alatau glaciers · Scenic flight",
    quoteRu:
      "«Увидеть озёра и хребты Тянь-Шаня из кабины пилота — кадры, которые не забываются»",
    quoteEn:
      "“Seeing Tian Shan peaks and alpine lakes from the cockpit stays with you forever”",
    guestRu: "Авиаэкскурсия из Алматы",
    guestEn: "Private aerial tour",
    pos: "50% 25%",
  },
];

export default function ExpeditionHero({
  home,
  season,
  onSeasonChange,
  searchQuery,
  onSearchChange,
  onMatch,
  onOpenTourId,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const stories =
    home?.photo && home.photo !== "charyn-hiking-view.webp"
      ? [
          {
            ...HERO_STORIES[0],
            photo: photoSrc(home.photo),
          },
          ...HERO_STORIES.slice(1),
        ]
      : HERO_STORIES;
  const current = stories[activeIdx] || stories[0];
  const suffix = t("из Алматы", "from Almaty");

  function handleSeason(nextSeason) {
    onSeasonChange(nextSeason);
    if (nextSeason === "winter") setActiveIdx(1);
    else if (nextSeason === "summer") setActiveIdx(0);
  }

  return (
    <div className="hero-stage">
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-copy" data-reveal>
          <div className="hero-topline">
            <span className="agency-kicker">
              KAZAKHSTAN TRAVEL AGENCY · С 2011 ГОДА
            </span>
            <div
              className="season-switch"
              role="group"
              aria-label={t("Сезон отдыха", "Travel season")}
            >
              <button
                type="button"
                aria-pressed={season === "all"}
                onClick={() => handleSeason("all")}
              >
                {t("Все сезоны", "All seasons")}
              </button>
              <button
                type="button"
                aria-pressed={season === "summer"}
                onClick={() => handleSeason("summer")}
              >
                <Sun size={13} /> {t("Летом", "Summer")}
              </button>
              <button
                type="button"
                aria-pressed={season === "winter"}
                onClick={() => handleSeason("winter")}
              >
                <Snowflake size={13} /> {t("Зимой", "Winter")}
              </button>
            </div>
          </div>

          <h1 className="hero-headline">
            {home.title.endsWith(suffix) ? (
              <>
                {home.title.slice(0, -suffix.length).trim()} <em>{suffix}</em>
              </>
            ) : (
              home.title
            )}
          </h1>

          <p className="hero-lead">
            {home.description}{" "}
            <span className="hero-motto">
              {t(
                "Вы сами задаёте ритм поездки — в машине только ваша компания и опытный гид.",
                "You set the rhythm of the day — just your company and an experienced guide.",
              )}
            </span>
          </p>

          <form
            className="hero-searchbar"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("routes")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
          >
            <Search size={17} className="hero-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={t(
                "Поиск места: Кольсай, Каинды, Чарын, Шымбулак, юрта",
                "Search places: Kolsai, Kaindy, Charyn, Shymbulak, yurt",
              )}
              placeholder={t(
                "Найти локацию: Кольсай, Каинды, Чарын, Актау, юрта…",
                "Search destination: Kolsai, Kaindy, Charyn, Aktau, yurt…",
              )}
            />
            <button type="submit" className="button hero-search-btn">
              {t("Смотреть туры", "View tours")} <ArrowRight size={15} />
            </button>
          </form>

          <div className="hero-cta-row">
            <a className="outline hero-builder-cta" href="#trip-builder">
              {t("Рассчитать маршрут по дням", "Plan itinerary & budget")}
            </a>
            <button type="button" className="link hero-ai-cta" onClick={onMatch}>
              {t("Подобрать по вашим пожеланиям →", "Match by preferences →")}
            </button>
          </div>

          <div className="trust-strip">
            <div className="avatar-stack" aria-hidden="true">
              <img src="/photos/joy-snowboarder.jpg" alt="" />
              <img src="/photos/charyn-shuttle-passenger.webp" alt="" />
              <img src="/photos/joy-snow-laugh.jpg" alt="" />
              <img src="/photos/joy-pilot.webp" alt="" />
            </div>
            <div className="trust-meta">
              <strong>
                <Star size={14} fill="currentColor" className="star-gold" /> 4.9
                {" · "}
                {t("Реальные отзывы гостей в Google", "Verified Google Reviews")}
              </strong>
              <span>
                {t(
                  "34 направления · Встреча у дверей отеля · Подготовленные 4×4",
                  "34 routes · Hotel pickup in Almaty · Prepared 4×4 vehicles",
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-mosaic" data-reveal style={{ "--delay": "90ms" }}>
          <div className="mosaic-main">
            <img
              key={current.photo}
              src={current.photo}
              alt={t(current.placeRu, current.placeEn)}
              style={{ objectPosition: current.pos }}
              fetchPriority="high"
            />
            <div className="mosaic-scrim" />
            <div className="mosaic-top-chip">
              <MapPin size={13} />
              <span>{t(current.placeRu, current.placeEn)}</span>
            </div>
            <div className="mosaic-caption">
              <blockquote>{t(current.quoteRu, current.quoteEn)}</blockquote>
              <div className="mosaic-caption-foot">
                <span>{t(current.guestRu, current.guestEn)}</span>
                <button
                  type="button"
                  className="mosaic-open-btn"
                  onClick={() => onOpenTourId(current.tourId)}
                >
                  {t("Программа маршрута →", "Open itinerary →")}
                </button>
              </div>
            </div>
          </div>

          <div
            className="mosaic-thumbs"
            role="tablist"
            aria-label={t("Фотоистории гостей", "Guest photo stories")}
          >
            {stories.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={
                  "mosaic-thumb" + (idx === activeIdx ? " is-active" : "")
                }
                onClick={() => setActiveIdx(idx)}
              >
                <img src={story.photo} alt={t(story.placeRu, story.placeEn)} />
                <span>
                  {idx === 0
                    ? t("Чарын", "Charyn")
                    : idx === 1
                      ? t("Шымбулак", "Shymbulak")
                      : idx === 2
                        ? t("Зима", "Winter")
                        : t("Авиатур", "Flight")}
                </span>
              </button>
            ))}
          </div>

          <div className="mosaic-mini-cards">
            <button
              type="button"
              className="mini-dest-card"
              onClick={() => onOpenTourId("express")}
            >
              <img
                src="/photos/kaindy.webp"
                alt={t("Озеро Каинды", "Lake Kaindy")}
                loading="lazy"
              />
              <div>
                <small>{t("За 1 день · Выезд 06:00", "1-Day Express")}</small>
                <strong>{t("Кольсай, Каинды и Чарын", "Kolsai, Kaindy & Charyn")}</strong>
              </div>
            </button>
            <button
              type="button"
              className="mini-dest-card"
              onClick={() => onOpenTourId("overnight")}
            >
              <img
                src="/photos/charyn-trip-yurt-interior.webp"
                alt={t("Ночёвка в Саты и юртах", "Yurt stay in Saty")}
                loading="lazy"
              />
              <div>
                <small>{t("2 дня · С ночёвкой в Саты", "2 Days · Overnight")}</small>
                <strong>{t("Озёра и ночь в юрте", "Lakes & Kazakh yurt")}</strong>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="wrap hero-pillars" data-reveal style={{ "--delay": "140ms" }}>
        <div className="pillar-item">
          <CarFront size={19} />
          <div>
            <strong>{t("Индивидуальный внедорожник 4×4", "Private 4×4 SUV")}</strong>
            <span>
              {t(
                "Только ваша семья или друзья — без посторонних",
                "Exclusively for your group, stop anytime",
              )}
            </span>
          </div>
        </div>
        <div className="pillar-item">
          <ShieldCheck size={19} />
          <div>
            <strong>{t("Понятный расчёт до выезда", "Clear pricing upfront")}</strong>
            <span>
              {t(
                "Ориентир прайса и пересчёт на каждого участника",
                "Published guide rates & per-guest calculation",
              )}
            </span>
          </div>
        </div>
        <div className="pillar-item">
          <MapPin size={19} />
          <div>
            <strong>{t("Подача к вашему отелю в Алматы", "Hotel pickup in Almaty")}</strong>
            <span>
              {t(
                "Забираем утром у входа и привозим обратно",
                "Door-to-door pickup and return",
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
