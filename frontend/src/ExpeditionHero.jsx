import React, { useState } from "react";
import {
  ArrowRight,
  Sparkles,
  MapPin,
  Sun,
  Snowflake,
  Star,
  Search,
  ShieldCheck,
  CarFront,
  Smile,
} from "lucide-react";
import { t } from "./locale.js";

const HERO_STORIES = [
  {
    id: "charyn-joy",
    photo: "/photos/charyn-shuttle-passenger.webp",
    season: "summer",
    tourId: "overnight",
    placeRu: "Долина замков · Чарынский каньон",
    placeEn: "Valley of Castles · Charyn Canyon",
    quoteRu: "«Никакой толпы и автобусов — остановились там, где захотели снимать!»",
    quoteEn: "“No tour buses or rush — we stopped wherever we wanted photos!”",
    guestRu: "Гости индивидуального тура · 4×4",
    guestEn: "Private 4×4 guests",
    pos: "50% 24%",
  },
  {
    id: "shymbulak-friends",
    photo: "/photos/joy-friends.jpg",
    season: "winter",
    tourId: "shymbulak",
    placeRu: "Горный курорт Шымбулак · 2260 м",
    placeEn: "Shymbulak Mountain Resort · 2,260 m",
    quoteRu: "«За 40 минут из центра Алматы оказались среди снежных вершин с друзьями»",
    quoteEn: "“40 minutes from downtown Almaty and we were riding snowy peaks together”",
    guestRu: "Зимний выезд компанией",
    guestEn: "Friends winter getaway",
    pos: "50% 20%",
  },
  {
    id: "snow-laugh",
    photo: "/photos/joy-snow-laugh.jpg",
    season: "winter",
    tourId: "snow-school",
    placeRu: "Тянь-Шань · Зимние эмоции",
    placeEn: "Tian Shan · Winter emotions",
    quoteRu: "«Даже если впервые на склоне — инструктор и гид делают день праздником»",
    quoteEn: "“Even on your first day in the snow, the guide makes it unforgettable”",
    guestRu: "Школа сноуборда и горных лыж",
    guestEn: "Ski & Snowboard School",
    pos: "50% 22%",
  },
  {
    id: "sky-pilot",
    photo: "/photos/joy-pilot.webp",
    season: "all",
    tourId: "helicopter",
    placeRu: "Над ледниками Алатау · Авиатур",
    placeEn: "Above Alatau glaciers · Helicopter tour",
    quoteRu: "«Увидеть изумрудные озёра и пики с высоты — впечатление на всю жизнь»",
    quoteEn: "“Seeing emerald lakes and peaks from the cockpit stays with you forever”",
    guestRu: "Индивидуальный полёт",
    guestEn: "Private scenic flight",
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
  const current = HERO_STORIES[activeIdx] || HERO_STORIES[0];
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
        <div className="hero-copy">
          <div className="hero-topline">
            <span className="sun-badge">
              <Smile size={15} />
              {t(
                "Счастливые лица · 0% ИИ-картинок",
                "Real happy guests · 0% AI images",
              )}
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
                {t("Круглый год", "All year")}
              </button>
              <button
                type="button"
                aria-pressed={season === "summer"}
                onClick={() => handleSeason("summer")}
              >
                <Sun size={14} /> {t("Летом", "Summer")}
              </button>
              <button
                type="button"
                aria-pressed={season === "winter"}
                onClick={() => handleSeason("winter")}
              >
                <Snowflake size={14} /> {t("Зимой", "Winter")}
              </button>
            </div>
          </div>

          <h1 className="hero-headline">
            {home.title.endsWith(suffix) ? (
              <>
                {home.title.slice(0, -suffix.length).trim()}{" "}
                <em>{suffix}</em>
              </>
            ) : (
              home.title
            )}
          </h1>

          <p className="hero-lead">
            {home.description}{" "}
            <span className="hero-motto">
              {t(
                "Вы сами управляете темпом отдыха — в машине только близкие люди.",
                "You set the pace — the 4×4 is exclusively for your people.",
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
            <Search size={18} className="hero-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={t(
                "Поиск места: Кольсай, Каинды, Чарын, Шымбулак, юрта",
                "Search places: Kolsai, Kaindy, Charyn, Shymbulak, yurt",
              )}
              placeholder={t(
                "Куда хотите? Кольсай, Каинды, Чарын, юрта, лыжи…",
                "Where to? Kolsai, Kaindy, Charyn, yurt, ski…",
              )}
            />
            <button type="submit" className="button hero-search-btn">
              {t("Найти тур", "Explore")} <ArrowRight size={16} />
            </button>
          </form>

          <div className="hero-cta-row">
            <a className="outline hero-builder-cta" href="#trip-builder">
              {t("Собрать маршрут за 30 сек", "Build route in 30s")}
            </a>
            <button type="button" className="link hero-ai-cta" onClick={onMatch}>
              <Sparkles size={16} />{" "}
              {t("Описать желание своими словами", "Describe your wish (AI)")}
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
                {t("С 2011 года в Алматы", "Trusted in Almaty since 2011")}
              </strong>
              <span>
                {t(
                  "34 авторские программы · Встреча у отеля · Свой гид-водитель",
                  "34 curated experiences · Hotel pickup · Personal guide-driver",
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-mosaic">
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
              <MapPin size={14} />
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
                  {t("Открыть этот тур →", "View this tour →")}
                </button>
              </div>
            </div>
          </div>

          <div
            className="mosaic-thumbs"
            role="tablist"
            aria-label={t("Фотоистории гостей", "Guest photo stories")}
          >
            {HERO_STORIES.map((story, idx) => (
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
                <img
                  src={story.photo}
                  alt={t(story.placeRu, story.placeEn)}
                />
                <span>
                  {idx === 0
                    ? t("Чарын", "Charyn")
                    : idx === 1
                      ? t("Друзья", "Friends")
                      : idx === 2
                        ? t("Снег", "Snow")
                        : t("Небо", "Flight")}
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
              <img src="/photos/kaindy.webp" alt={t("Озеро Каинды", "Lake Kaindy")} loading="lazy" />
              <div>
                <small>{t("Хит сезона", "Most popular")}</small>
                <strong>{t("Кольсай и Каинды", "Kolsai & Kaindy")}</strong>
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
                <small>{t("Без спешки · 2 дня", "Slow pace · 2 days")}</small>
                <strong>{t("Ночь в юрте у гор", "Overnight in Saty")}</strong>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="wrap hero-pillars">
        <div className="pillar-item">
          <CarFront size={20} />
          <div>
            <strong>{t("Только ваша компания в 4×4", "Private 4×4 SUV")}</strong>
            <span>{t("Без чужих людей и жёсткого графика", "No strangers, stop anytime")}</span>
          </div>
        </div>
        <div className="pillar-item">
          <ShieldCheck size={20} />
          <div>
            <strong>{t("Прозрачные цены до заявки", "Transparent guide prices")}</strong>
            <span>{t("Ориентир стоимости и расчёт на человека", "Clear totals & per-guest split")}</span>
          </div>
        </div>
        <div className="pillar-item">
          <MapPin size={20} />
          <div>
            <strong>{t("Встреча прямо у отеля", "Door-to-door pickup")}</strong>
            <span>{t("Водитель-гид заберёт и вернёт в Алматы", "Hotel pickup & return in Almaty")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
