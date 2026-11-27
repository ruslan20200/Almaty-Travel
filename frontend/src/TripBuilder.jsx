import React, { useState } from "react";
import {
  Clock,
  Users,
  Compass,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Home,
} from "lucide-react";
import { t } from "./locale.js";
import {
  priceLabel,
  splitPriceLabel,
  useCurrency,
  whatsappHref,
} from "./offer.js";
import { duration, photoSrc } from "./brand.jsx";
import { log } from "./tracking.js";

const PACE_OPTIONS = [
  {
    id: 1,
    ru: "1 день · Вечером в Алматы",
    en: "1 Day · Back in Almaty",
    hintRu: "Ранний выезд, все ключевые точки без ночёвки",
    hintEn: "Early start, main highlights without overnight stay",
  },
  {
    id: 2,
    ru: "2 дня · С ночёвкой",
    en: "2 Days · Overnight",
    hintRu: "Комфортный старт в 08:00, закат и отдых в Саты",
    hintEn: "Comfortable 08:00 start, sunset and night in Saty",
  },
  {
    id: 3,
    ru: "3 дня · Озёра + Бархан",
    en: "3 Days · Lakes + Dune",
    hintRu: "Кольсай, Каинды, Чарын и национальный парк Алтын-Эмель",
    hintEn: "Kolsai, Kaindy, Charyn & Altyn-Emel National Park",
  },
  {
    id: 4,
    ru: "4–6 дней · Экспедиция",
    en: "4–6 Days · Expedition",
    hintRu: "Большое Золотое кольцо по всем паркам региона",
    hintEn: "Grand Golden Ring across the region’s parks",
  },
];

const MOOD_OPTIONS = [
  { id: "scenic", ru: "Панорамы без спешки", en: "Scenic & relaxed" },
  { id: "hiking", ru: "Пешие тропы (хайкинг)", en: "Trail hiking" },
  { id: "winter", ru: "Зима и горные склоны", en: "Winter & ski slopes" },
  { id: "air", ru: "Вертолёт и авиация", en: "Helicopter & flight" },
];

const STAY_OPTIONS = [
  { id: "guesthouse", ru: "Гостевой дом в Саты", en: "Guest house in Saty" },
  { id: "yurt", ru: "Казахская юрта", en: "Traditional yurt" },
  { id: "camp", ru: "Палаточный лагерь", en: "Mountain camp" },
];

function pickTour(tours, daysChoice, mood, stay) {
  if (!tours.length) return null;
  const byId = (id) => tours.find((item) => item.id === id);

  if (mood === "air") {
    return (
      byId("helicopter") ||
      byId("plane") ||
      tours.find((x) => x.listing?.category === "air") ||
      tours[0]
    );
  }
  if (mood === "winter") {
    if (daysChoice >= 2)
      return byId("winter-lakes") || byId("shymbulak") || tours[0];
    return (
      byId("shymbulak") ||
      byId("snow-school") ||
      byId("winter-lakes") ||
      tours[0]
    );
  }
  if (daysChoice === 1) {
    if (mood === "hiking")
      return byId("issyk") || byId("charyn") || byId("express") || tours[0];
    return byId("express") || byId("bao") || byId("charyn") || tours[0];
  }
  if (daysChoice === 2) {
    if (mood === "hiking")
      return byId("emel-two") || byId("overnight") || tours[0];
    return byId("overnight") || byId("emel-two") || tours[0];
  }
  if (daysChoice === 3) {
    if (stay === "camp")
      return byId("kolsai-camp") || byId("kolsai-walk") || tours[0];
    if (mood === "hiking")
      return byId("kolsai-walk") || byId("three-canyons") || tours[0];
    return byId("expedition") || byId("three-canyons") || tours[0];
  }
  return byId("ring") || byId("ring-six") || byId("kegen") || tours[0];
}

function explainAdaptation(daysChoice, mood, stay) {
  if (mood === "air") {
    return t(
      "Вместо многочасового переезда — вылет из Боралдая или Шалкара: ледники и озёра Тянь-Шаня откроются с высоты.",
      "Replaces long highway drives with a direct takeoff to view glaciers and alpine lakes from above.",
    );
  }
  if (mood === "winter") {
    return t(
      "Зимний график: учтены прогретый внедорожник от отеля, зимний проезд и световой день в горах.",
      "Winter schedule: accounts for heated 4×4 hotel transfer, winter road access, and mountain daylight.",
    );
  }
  if (daysChoice === 1) {
    return mood === "hiking"
      ? t(
          "Активный день: 4 км пешего маршрута к Медвежьему водопаду + высокогорное озеро Иссык, возвращение к 18:00.",
          "Active day route: 4 km hike to Bear Waterfall + Issyk Lake, back in Almaty by 18:00.",
        )
      : t(
          "Маршрут перестроен на 1 день: ночёвка в Саты исключена, выезд перенесён на 06:00 — вы успеете увидеть Каинды, Кольсай и Чарын до 23:00.",
          "Adapted for 1 day: skips overnight stay via an early 06:00 start so you cover Kaindy, Kolsai & Charyn by 23:00.",
        );
  }
  if (daysChoice === 2) {
    return stay === "yurt"
      ? t(
          "Двухдневный темп с ночёвкой в юрте: спокойный выезд в 08:00, закат в горах и утренний визит на озеро Каинды без спешки.",
          "Two-day yurt itinerary: relaxed 08:00 departure, mountain sunset, and quiet morning at Lake Kaindy.",
        )
      : t(
          "Оптимальный баланс: старт в 08:00 вместо 06:00, отдых в семейном гостевом доме Саты и вдвое больше времени на прогулки.",
          "Balanced pace: 08:00 hotel pickup, warm family guest house in Saty, and double the walking time at the lakes.",
        );
  }
  if (daysChoice === 3) {
    return stay === "camp"
      ? t(
          "Треккинговый формат: пешие переходы 10, 9 и 18 км с лагерем у Кольсая-2 и выходом к дикому верхнему озеру.",
          "Trekking format: 10, 9 and 18 km stages with a lakeside camp at Middle Kolsai and hike to Upper Kolsai.",
        )
      : t(
          "Контрастный маршрут на 3 дня: еловые ущелья Кольсая, красный каньон Чарын, Поющий бархан и меловые горы Актау.",
          "3-day contrast loop: Kolsai pine gorges, red Charyn cliffs, Singing Dune sunset, and chalk Aktau hills.",
        );
  }
  return t(
    "Круговая экспедиция 4+ дня: маршрут построен кольцом без повторных переездов через степи, каньоны и горные озёра.",
    "Circular 4+ day overland loop with zero backtracking across desert parks, canyons, and alpine lakes.",
  );
}

export default function TripBuilder({ tours, onOpenDetail, onOpenRequest }) {
  useCurrency();
  const [daysChoice, setDaysChoice] = useState(2);
  const [mood, setMood] = useState("scenic");
  const [guests, setGuests] = useState(4);
  const [stay, setStay] = useState("yurt");

  const matched = pickTour(tours, daysChoice, mood, stay);
  if (!matched) return null;

  const steps = matched.program
    .split("\n")
    .map((s) => s.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);

  const split = splitPriceLabel(matched, guests);
  const stayText =
    daysChoice >= 2 && mood !== "air"
      ? STAY_OPTIONS.find((s) => s.id === stay)?.[t("ru", "en")]
      : null;

  const customNote =
    t("Расчёт с сайта: ", "Website plan: ") +
    `${guests} ${t("чел.", "guests")}, ` +
    `${MOOD_OPTIONS.find((m) => m.id === mood)?.[t("ru", "en")]}` +
    (stayText ? `, ${stayText}` : "");

  return (
    <section
      id="trip-builder"
      data-section="routes"
      className="builder-section wrap"
    >
      <div className="builder-header" data-reveal>
        <div>
          <span className="eyeline">
            02 · {t("КОНСТРУКТОР МАРШРУТА И БЮДЖЕТА", "ITINERARY & BUDGET PLANNER")}
          </span>
          <h2>
            {t(
              "Настройте длительность и состав группы",
              "Configure duration, pace, and group size",
            )}
          </h2>
        </div>
        <p className="builder-sub">
          {t(
            "Переключайте дни и формат отдыха — программа, график выезда и ориентир стоимости на участника пересчитываются сразу.",
            "Switch days and travel style — departure timing, stops, and per-guest cost recalculate immediately.",
          )}
        </p>
      </div>

      <div className="builder-grid">
        <div className="builder-controls" data-reveal>
          <div className="control-group">
            <span className="control-label">
              <Clock size={15} />{" "}
              {t("1. Доступное время", "1. Available time")}
            </span>
            <div className="pace-cards">
              {PACE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={daysChoice === opt.id}
                  className={
                    "pace-card" + (daysChoice === opt.id ? " active" : "")
                  }
                  onClick={() => setDaysChoice(opt.id)}
                >
                  <strong>{t(opt.ru, opt.en)}</strong>
                  <small>{t(opt.hintRu, opt.hintEn)}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">
              <Compass size={15} />{" "}
              {t("2. Акцент в поездке", "2. Trip focus")}
            </span>
            <div className="pills">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mood === m.id}
                  onClick={() => setMood(m.id)}
                >
                  {t(m.ru, m.en)}
                </button>
              ))}
            </div>
          </div>

          <div className="control-row-split">
            <div className="control-group">
              <span className="control-label">
                <Users size={15} />{" "}
                {t("3. Участников в группе", "3. Group size")}
              </span>
              <div className="stepper">
                <button
                  type="button"
                  aria-label={t("Уменьшить число гостей", "Fewer guests")}
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                >
                  −
                </button>
                <strong>
                  {guests}{" "}
                  {t(
                    guests === 1 ? "гость" : guests < 5 ? "гостя" : "гостей",
                    guests === 1 ? "guest" : "guests",
                  )}
                </strong>
                <button
                  type="button"
                  aria-label={t("Увеличить число гостей", "More guests")}
                  onClick={() => setGuests(Math.min(16, guests + 1))}
                >
                  +
                </button>
              </div>
              <small className="stepper-note">
                {guests <= 4
                  ? t("1 внедорожник 4×4", "1 private 4×4 SUV")
                  : t("2 машины 4×4 или минивэн", "2 SUVs or group van")}
              </small>
            </div>

            {daysChoice >= 2 && mood !== "air" && (
              <div className="control-group">
                <span className="control-label">
                  <Home size={15} />{" "}
                  {t("4. Формат ночёвки", "4. Accommodation")}
                </span>
                <div className="stay-pills">
                  {STAY_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={stay === s.id}
                      onClick={() => setStay(s.id)}
                    >
                      {t(s.ru, s.en)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className="builder-result"
          role="region"
          aria-live="polite"
          data-reveal
          style={{ "--delay": "100ms" }}
        >
          <div className="result-banner">
            <img
              key={matched.photo}
              src={photoSrc(matched.photo)}
              alt={matched.title}
              onError={(e) => {
                e.currentTarget.src = "/photos/charyn-valley-of-castles.webp";
              }}
            />
            <div className="result-badges">
              <span className="badge-pill">{duration(matched.days)}</span>
              {stayText && (
                <span className="badge-pill badge-sun">{stayText}</span>
              )}
            </div>
          </div>

          <div className="result-body">
            <div className="adaptation-callout">
              <CheckCircle2 size={17} />
              <p>{explainAdaptation(daysChoice, mood, stay)}</p>
            </div>

            <small className="result-places">{matched.places}</small>
            <h3>{matched.title}</h3>
            <p className="result-desc">{matched.description}</p>

            <ol className="timeline-steps">
              {steps.slice(0, 4).map((line, i) => (
                <li key={i}>
                  <span className="step-dot">
                    {steps.length > 1
                      ? t(`День ${i + 1}`, `Day ${i + 1}`)
                      : t("Этап", "Stage")}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>

            <div className="result-pricing-box">
              <div>
                <span className="price-caption">
                  {t("Ориентир стоимости", "Published guide rate")}
                </span>
                <strong className="price-big">{priceLabel(matched)}</strong>
              </div>
              {split && (
                <div className="split-badge">
                  <span>{t("На одного участника", "Per person")}</span>
                  <strong>{split}</strong>
                </div>
              )}
            </div>

            <div className="result-actions">
              <a
                className="button wa-button"
                href={whatsappHref(matched, customNote)}
                target="_blank"
                rel="noreferrer"
                onClick={() => log("whatsapp_click", "routes", matched.id)}
              >
                <MessageCircle size={16} />
                {t("Согласовать в WhatsApp", "Confirm via WhatsApp")}
              </a>
              <button
                type="button"
                className="outline"
                onClick={() => onOpenRequest(matched)}
              >
                {t("Заявка на сайте", "Request quote")} <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="link"
                onClick={() => onOpenDetail(matched)}
              >
                {t("Полное описание →", "Full details →")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
