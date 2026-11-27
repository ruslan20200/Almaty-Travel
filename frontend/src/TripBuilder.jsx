import React, { useState } from "react";
import {
  Clock,
  Users,
  Compass,
  MessageCircle,
  ArrowRight,
  Sparkles,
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
import { duration } from "./brand.jsx";
import { log } from "./tracking.js";

const PACE_OPTIONS = [
  {
    id: 1,
    ru: "1 день · Вечером дома",
    en: "1 Day · Back tonight",
    hintRu: "Выезд пораньше, максимум впечатлений без ночёвки",
    hintEn: "Early start, maximum highlights without overnight stay",
  },
  {
    id: 2,
    ru: "2 дня · С ночёвкой",
    en: "2 Days · Overnight",
    hintRu: "Спокойный темп, закат в горах и уютный вечер в Саты",
    hintEn: "Relaxed pace, mountain sunset and cosy night in Saty",
  },
  {
    id: 3,
    ru: "3 дня · Глубокий маршрут",
    en: "3 Days · Deep route",
    hintRu: "Озёра + Поющий бархан или пеший поход к Кольсаю-2/3",
    hintEn: "Lakes + Singing Dune or hiking to Middle/Upper Kolsai",
  },
  {
    id: 4,
    ru: "4–6 дней · Экспедиция",
    en: "4–6 Days · Expedition",
    hintRu: "Большое Золотое кольцо Алматинской области",
    hintEn: "Full Golden Ring across all national parks",
  },
];

const MOOD_OPTIONS = [
  { id: "scenic", ru: "Панорамы без спешки", en: "Scenic & relaxed" },
  { id: "hiking", ru: "Больше пешком (хайкинг)", en: "More hiking on foot" },
  { id: "winter", ru: "Снег, лыжи и зима", en: "Snow, ski & winter" },
  { id: "air", ru: "Небо и полёт", en: "Helicopter & flight" },
];

const STAY_OPTIONS = [
  { id: "guesthouse", ru: "Гостевой дом в Саты", en: "Guest house in Saty" },
  { id: "yurt", ru: "Традиционная юрта", en: "Traditional Kazakh yurt" },
  { id: "camp", ru: "Палаточный лагерь у озера", en: "Mountain tent camp" },
];

function pickTour(tours, daysChoice, mood, stay) {
  if (!tours.length) return null;
  const byId = (id) => tours.find((item) => item.id === id);

  if (mood === "air") {
    return byId("helicopter") || byId("airplane") || tours.find((x) => x.listing?.category === "air") || tours[0];
  }
  if (mood === "winter") {
    if (daysChoice >= 2) return byId("winter-lakes") || byId("shymbulak") || tours[0];
    return byId("shymbulak") || byId("snow-school") || byId("winter-lakes") || tours[0];
  }
  if (daysChoice === 1) {
    if (mood === "hiking") return byId("issyk") || byId("charyn") || byId("express") || tours[0];
    return byId("express") || byId("bao") || byId("charyn") || tours[0];
  }
  if (daysChoice === 2) {
    if (mood === "hiking") return byId("emel-two") || byId("overnight") || tours[0];
    return byId("overnight") || byId("emel-two") || tours[0];
  }
  if (daysChoice === 3) {
    if (stay === "camp") return byId("kolsai-camp") || byId("kolsai-walk") || tours[0];
    if (mood === "hiking") return byId("kolsai-walk") || byId("three-canyons") || tours[0];
    return byId("expedition") || byId("three-canyons") || tours[0];
  }
  return byId("ring") || byId("ring-six") || byId("kegen") || tours[0];
}

function explainAdaptation(daysChoice, mood, stay) {
  if (mood === "air") {
    return t(
      "Вместо многочасового переезда — обзорный вылет из Алматы: вы увидите ледники и горные озёра с высоты птичьего полёта.",
      "Instead of hours on the road, take off from Almaty to see glaciers and alpine lakes from the sky.",
    );
  }
  if (mood === "winter") {
    return t(
      "Зимний режим: учтены тёплый трансфер из отеля, состояние горных дорог и время работы канатных дорог Шымбулака.",
      "Winter mode: accounts for heated hotel transfer, winter road access, and Shymbulak lift hours.",
    );
  }
  if (daysChoice === 1) {
    return mood === "hiking"
      ? t(
          "Однодневный активный баланс: 4 км живописной тропы к Медвежьему водопаду + озеро Иссык и возвращение к ужину в 18:00.",
          "Active 1-day balance: 4 km trail to Bear Waterfall + Issyk Lake and back in Almaty by 18:00.",
        )
      : t(
          "Режим экспресс-дня: ночёвка в Саты убрана, выезд перенесён на 06:00 — вы успеете увидеть Каинды, Кольсай и Чарын до 23:00.",
          "Express 1-day mode: skips overnight lodging via an early 06:00 departure so you see Kaindy, Kolsai & Charyn by 23:00.",
        );
  }
  if (daysChoice === 2) {
    return stay === "yurt"
      ? t(
          "Спокойный ритм на 2 дня + колорит: после Чарына и Кольсая вас ждёт вечер в казахской юрте, а утром — свежее озеро Каинды без толп.",
          "Relaxed 2-day rhythm: after Charyn and Kolsai, spend a cosy evening in a Kazakh yurt and visit Kaindy fresh in the morning.",
        )
      : t(
          "Оптимальный выбор гостей: выезд в 08:00 (а не в 6 утра!), тёплая ночёвка в Саты и в два раза больше времени у воды.",
          "Guest favourite: comfortable 08:00 start (instead of 6 AM!), warm guest house in Saty, and twice as much time by the lakes.",
        );
  }
  if (daysChoice === 3) {
    return stay === "camp"
      ? t(
          "Экспедиционный треккинг: переходы 10, 9 и 18 км с ночёвкой в палатках у второго озера и выходом к дикому Кольсаю-3.",
          "Trekking route: 10, 9 and 18 km days with lakeside camping at Middle Kolsai and ascent to Upper Kolsai.",
        )
      : t(
          "Максимум контрастов за 3 дня: альпийские ели Кольсая сменяются каньоном Чарын, Поющим барханом и марсианскими горами Актау.",
          "Maximum contrast in 3 days: alpine Kolsai pines give way to Charyn Canyon, Singing Dune sunset, and red Aktau hills.",
        );
  }
  return t(
    "Полное погружение на 4+ дня: круговой маршрут без повторных дорог — пустыня Алтын-Эмель, каньоны и горные озёра в одной поездке.",
    "Full 4+ day immersion: circular overland loop with zero backtracking across Altyn-Emel, canyons, and lakes.",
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
    t("Параметры из конструктора: ", "Trip builder specs: ") +
    `${guests} ${t("чел.", "guests")}, ` +
    `${MOOD_OPTIONS.find((m) => m.id === mood)?.[t("ru", "en")]}` +
    (stayText ? `, ${stayText}` : "");

  return (
    <section
      id="trip-builder"
      data-section="routes"
      className="builder-section wrap"
    >
      <div className="builder-header">
        <div>
          <span className="eyeline">
            <Sparkles size={14} />{" "}
            {t("Интерактивный планировщик", "Interactive Trip Builder")}
          </span>
          <h2>
            {t(
              "Соберите поездку под свой темп за 30 секунд",
              "Shape a trip around your pace in 30 seconds",
            )}
          </h2>
        </div>
        <p className="builder-sub">
          {t(
            "Меняйте дни, стиль отдыха и размер компании — маршрут, тайминг и расчёт на человека перестроятся мгновенно.",
            "Adjust days, travel mood, and group size — watch the itinerary, pacing, and per-person split adapt live.",
          )}
        </p>
      </div>

      <div className="builder-grid">
        <div className="builder-controls">
          <div className="control-group">
            <span className="control-label">
              <Clock size={16} />{" "}
              {t("1. Сколько у вас времени?", "1. How much time do you have?")}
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
              <Compass size={16} />{" "}
              {t("2. Что хочется больше всего?", "2. What is your travel mood?")}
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
                <Users size={16} />{" "}
                {t("3. Ваша компания", "3. Your group size")}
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
                  ? t("1 комфортный внедорожник 4×4", "Fits 1 private 4×4 SUV")
                  : t("2 внедорожника или минивэн для группы", "2 SUVs or private group van")}
              </small>
            </div>

            {daysChoice >= 2 && mood !== "air" && (
              <div className="control-group">
                <span className="control-label">
                  <Home size={16} />{" "}
                  {t("4. Где переночевать?", "4. Preferred stay")}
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

        <div className="builder-result" role="region" aria-live="polite">
          <div className="result-banner">
            <img
              src={"/photos/" + matched.photo}
              alt={matched.title}
              loading="lazy"
            />
            <div className="result-badges">
              <span className="badge-pill">
                {duration(matched.days)}
              </span>
              {stayText && <span className="badge-pill badge-sun">{stayText}</span>}
            </div>
          </div>

          <div className="result-body">
            <div className="adaptation-callout">
              <CheckCircle2 size={18} />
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
                      : t("Маршрут", "Route")}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>

            <div className="result-pricing-box">
              <div>
                <span className="price-caption">
                  {t("Ориентир по каталогу", "Catalogue guide price")}
                </span>
                <strong className="price-big">{priceLabel(matched)}</strong>
              </div>
              {split && (
                <div className="split-badge">
                  <span>{t("В пересчёте на гостя", "Split per person")}</span>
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
                <MessageCircle size={17} />
                {t("Отправить этот план в WhatsApp", "Send this plan to WhatsApp")}
              </a>
              <button
                type="button"
                className="outline"
                onClick={() => onOpenRequest(matched)}
              >
                {t("Оставить заявку", "Book on site")} <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="link"
                onClick={() => onOpenDetail(matched)}
              >
                {t("Подробная программа →", "Full details →")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
