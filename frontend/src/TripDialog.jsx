import {
  categoryName,
  priceLabel,
  splitPriceLabel,
  useCurrency,
  whatsappHref,
} from "./offer.js";
import { t as tr } from "./locale.js";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  X,
  MapPin,
  CalendarDays,
  MessageCircle,
  Sparkles,
  Heart,
  Users,
} from "lucide-react";
import { photoLabel, duration } from "./brand.jsx";
import { request } from "./api.js";
import { visit, log } from "./tracking.js";
import { recommend } from "./recommend.js";

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay();
}

async function closeTopLayer(element, onDone) {
  if (!element) return onDone();
  if (!supportsTopLayerExit()) {
    element.setAttribute("data-closing", "");
    const animations = element.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    element.removeAttribute("data-closing");
  }
  if (element.open) element.close();
  onDone();
}

function Inquiry({ tour }) {
  const [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const attempt = useRef({ signature: null, id: null });
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Almaty",
  }).format(new Date());

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const date = form.get("date"),
      guests = Number(form.get("guests"));
    try {
      const contact = Object.fromEntries(
        ["name", "phone", "email", "note"].map((key) => [
          key,
          String(form.get(key) || "").trim(),
        ]),
      );
      const signature = JSON.stringify([tour.id, date, guests, contact]);
      if (attempt.current.signature !== signature)
        attempt.current = { signature, id: crypto.randomUUID() };
      const { code } = await request("inquiry", {
        method: "POST",
        data: {
          tour: tour.id,
          contact,
          date,
          guests,
          requestId: attempt.current.id,
          visit: visit(),
        },
      });
      setResult({
        code,
        date,
        guests,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (result)
    return (
      <div className="notice">
        <h3>{tr("Заявка сохранена!", "Request received!")}</h3>
        <p>
          {tr("Номер заявки", "Request number")} <strong>{result.code}</strong>.{" "}
          {tr(
            "Контакты уже переданы в кабинет менеджера — мы свяжемся с вами для подтверждения деталей.",
            "Your details are in the manager dashboard — we will reach out shortly.",
          )}
        </p>
        <a
          className="button wa-button"
          href={whatsappHref(
            tour,
            `${tr("Заявка", "Request")} #${result.code} · ${result.date} · ${result.guests} ${tr("чел.", "guests")}`,
          )}
          target="_blank"
          rel="noreferrer"
          onClick={() => log("whatsapp_click", "request", tour.id)}
        >
          <MessageCircle size={17} />{" "}
          {tr("Ускорить ответ в WhatsApp", "Open WhatsApp now")}
        </a>
      </div>
    );

  return (
    <form
      onSubmit={submit}
      aria-label={tr("Заявка на поездку", "Trip request")}
      className="inquiry-form"
    >
      <div className="formrow">
        <label>
          {tr("Дата выезда", "Departure date")}
          <input name="date" type="date" required min={today} defaultValue={today} />
        </label>
        <label>
          {tr("Количество гостей", "Number of guests")}
          <input
            name="guests"
            type="number"
            required
            min="1"
            max="50"
            defaultValue="2"
          />
        </label>
      </div>
      <div className="formrow">
        <label>
          {tr("Ваше имя", "Your name")}
          <input
            name="name"
            autoComplete="name"
            maxLength={100}
            placeholder={tr("Например, Алия", "e.g. Aliya")}
            required
          />
        </label>
        <label>
          {tr("Телефон / WhatsApp", "Phone / WhatsApp")}
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={32}
            placeholder="+7 707 000 00 00"
            required
          />
        </label>
      </div>
      <label>
        {tr("Email (необязательно)", "Email (optional)")}
        <input type="email" name="email" autoComplete="email" maxLength={254} />
      </label>
      <label>
        {tr("Пожелания по темпу, детям или ночёвке", "Notes on pace, kids or stay (optional)")}
        <textarea name="note" maxLength={1200} rows={3} />
      </label>
      <p className="muted">
        {tr(
          "Заявка сразу отобразится у менеджера агентства. Оплата на сайте не списывается.",
          "Your request goes directly to the manager. No online payment is charged now.",
        )}
      </p>
      <button className="button" disabled={busy}>
        {busy
          ? tr("Отправляем…", "Sending…")
          : tr("Оставить заявку", "Submit request")}{" "}
        <ArrowRight size={16} />
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

const SAMPLE_WISHES = [
  [
    "Два дня на озёрах с ночёвкой в Саты без спешки",
    "Two days by the lakes with a cosy night in Saty",
  ],
  [
    "Успеть за один день увидеть Каинды, Кольсай и Чарын",
    "One day express to Kaindy, Kolsai and Charyn",
  ],
  [
    "Три дня: Поющий бархан, горы Актау и озёра",
    "Three days: Singing Dune, Aktau mountains and lakes",
  ],
  [
    "Золотое кольцо на четыре дня по нацпаркам",
    "Four day Golden Ring across national parks",
  ],
];

function Matcher({ tours, open }) {
  const [wish, setWish] = useState(""),
    [match, setMatch] = useState(undefined);

  function runMatch(text) {
    setWish(text);
    setMatch(recommend(text, tours));
    log("recommend", "routes");
  }

  return (
    <div className="matcher-box">
      <span className="eyeline">
        <Sparkles size={15} /> {tr("Умный подбор маршрута", "Smart Tour Matcher")}
      </span>
      <h2>
        {tr("Опишите идеальную поездку своими словами", "Describe your ideal day in your own words")}
      </h2>
      <p>
        {tr(
          "Локальный алгоритм сопоставит пожелания, места и количество дней с 34 реальными программами агентства.",
          "Matches your timeframe, pace, and places against all 34 agency experiences.",
        )}
      </p>

      <div className="quick-wishes">
        {SAMPLE_WISHES.map(([ru, en], idx) => {
          const text = tr(ru, en);
          return (
            <button
              key={idx}
              type="button"
              className="wish-chip"
              onClick={() => runMatch(text)}
            >
              {text}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runMatch(wish);
        }}
      >
        <label>
          {tr("Ваши пожелания", "Your preferences")}
          <textarea
            required
            minLength="3"
            maxLength="500"
            value={wish}
            onChange={(e) => {
              setWish(e.target.value);
              setMatch(undefined);
            }}
            placeholder={tr(
              "Например: хотим с семьёй на 2 дня к озёрам и переночевать в юрте",
              "For example: two days with family by the lakes and a yurt stay",
            )}
          />
        </label>
        <button className="button">
          {tr("Подобрать тур", "Find my tour")} <ArrowRight size={16} />
        </button>
      </form>
      {match === null && (
        <p role="status" className="notice">
          {tr(
            "Точного совпадения не нашлось — попробуйте указать число дней (1, 2, 3, 4) или локацию (Кольсай, Чарын, Актау, Шымбулак).",
            "No close match yet — try adding a day count (1–4) or place name (Kolsai, Charyn, Aktau).",
          )}
        </p>
      )}
      {match && (
        <div className="notice match-card" role="status">
          <div className="match-card-row">
            <img src={"/photos/" + match.photo} alt={match.title} />
            <div>
              <small>
                {duration(match.days)} · {priceLabel(match)}
              </small>
              <h3>{match.title}</h3>
              <p>{match.description}</p>
              <button
                type="button"
                className="button"
                onClick={() => open("detail", match)}
              >
                {tr("Открыть программу →", "See itinerary →")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TripDialog({
  view,
  tours,
  savedIds = [],
  onToggleSave,
  open,
  close,
}) {
  useCurrency();
  const ref = useRef(null),
    heading = useRef(null);
  const [groupSize, setGroupSize] = useState(4);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Mandatory fallback per modern-web-guidance light-dismiss-a-dialog
    let onBackdropClick;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      onBackdropClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) closeTopLayer(dialog, close);
      };
      dialog.addEventListener("click", onBackdropClick);
    }

    return () => {
      document.body.style.overflow = previous;
      if (onBackdropClick) dialog.removeEventListener("click", onBackdropClick);
    };
  }, []);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
    heading.current?.focus();
  }, [view]);

  const { kind, tour } = view;
  const isSaved = tour && savedIds.includes(tour.id);

  return (
    <dialog
      ref={ref}
      {...{ closedby: "any" }}
      aria-label={
        kind === "compare" || kind === "saved"
          ? tr("Сравнение маршрутов", "Compare itineraries")
          : tour?.title || tr("Подбор тура", "Tour finder")
      }
      data-section={kind === "match" || kind === "saved" ? "routes" : kind}
      data-tour={tour?.id || ""}
      onCancel={(e) => {
        e.preventDefault();
        closeTopLayer(ref.current, close);
      }}
      onClose={() => close()}
    >
      <button
        ref={heading}
        type="button"
        aria-label={tr("Закрыть", "Close")}
        className="close"
        onClick={() => closeTopLayer(ref.current, close)}
      >
        <X size={20} />
      </button>

      {kind === "detail" && tour && (
        <>
          <div className="detail-hero">
            <img
              className="detail-image"
              src={"/photos/" + tour.photo}
              alt={photoLabel(tour.photo)}
            />
            {onToggleSave && (
              <button
                type="button"
                className={"save-fab" + (isSaved ? " is-saved" : "")}
                onClick={() => onToggleSave(tour.id)}
                aria-label={
                  isSaved
                    ? tr("Убрать из избранного", "Remove from saved")
                    : tr("Сохранить маршрут", "Save tour")
                }
              >
                <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
              </button>
            )}
          </div>
          <div className="dialog-body">
            <div className="dialog-badges">
              <span className="badge-pill">
                <CalendarDays size={14} /> {duration(tour.days)}
              </span>
              <span className="badge-pill">
                {categoryName(tour.listing?.category)}
              </span>
            </div>
            <h2>{tour.title}</h2>
            <p className="dialog-lead">{tour.description}</p>
            <p className="muted">
              <MapPin size={16} /> {tour.places}
            </p>

            <div className="dialog-price-panel">
              <div>
                <small>{tr("Стоимость программы", "Programme pricing")}</small>
                <strong className="dialog-price-main">{priceLabel(tour)}</strong>
                {splitPriceLabel(tour, groupSize) && (
                  <span className="dialog-split-line">
                    {splitPriceLabel(tour, groupSize)}
                  </span>
                )}
              </div>
              {tour.listing?.amount && tour.id !== "snow-school" && (
                <div className="dialog-group-calc">
                  <span>
                    <Users size={14} /> {tr("Делим на:", "Split by:")}
                  </span>
                  <div className="mini-stepper">
                    {[2, 4, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={groupSize === n}
                        onClick={() => setGroupSize(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {tour.listing?.priceSource && !tour.rate && (
              <p className="price-footnote">
                {tr(
                  "Ориентир из открытого прайса агентства (проверено 27.11.2026). Точную сумму под вашу дату и состав группы подтвердит менеджер.",
                  "Guide amount from the agency catalogue (checked 27 Nov 2026). Exact quote confirmed for your date and group.",
                )}{" "}
                <a
                  className="link"
                  target="_blank"
                  rel="noreferrer"
                  href={tour.listing.priceSource}
                >
                  {tr("Источник цены ↗", "Price source ↗")}
                </a>
              </p>
            )}

            <h3>{tr("Программа по шагам", "Step-by-step itinerary")}</h3>
            <ol className="itinerary">
              {tour.program
                .split("\n")
                .filter(Boolean)
                .map((s, i) => (
                  <li key={i}>{s.replace(/^\d+\.\s*/, "")}</li>
                ))}
            </ol>

            {tour.listing?.source && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href={tour.listing?.source}
              >
                {tr(
                  "Страница маршрута на almaty-travel.kz ↗",
                  "Original page on almaty-travel.kz ↗",
                )}
              </a>
            )}

            {tour.listing?.category === "tour" && (
              <>
                <h3>{tr("Что включено", "What’s arranged")}</h3>
                <p>
                  {tour.listing.jeepPackage
                    ? tr(
                        "Подготовленный внедорожник 4×4 с топливом, опытный гид-водитель, питьевая вода и эко-сборы нацпарков. Проживание (гостевой дом / юрта) и питание подбираются под ваш вкус.",
                        "Prepared 4×4 SUV with fuel, guide-driver, drinking water and national park fees. Guest house or yurt stays and meals are tailored to your group.",
                      )
                    : tr(
                        "Встреча у отеля в Алматы, сопровождение и маршрут под ваш темп. Детали входных билетов и обеда уточняются при бронировании.",
                        "Hotel pickup in Almaty, private guidance, and flexible stops. Tickets and meals confirmed when booking.",
                      )}
                </p>
              </>
            )}

            {tour.id === "snow-school" ? (
              <a
                className="button"
                href="https://snow-school.kz/"
                target="_blank"
                rel="noreferrer"
              >
                {tr("Записаться в школе ↗", "Book with the school ↗")}
              </a>
            ) : (
              <div className="dialog-cta-bar">
                <a
                  className="button wa-button"
                  href={whatsappHref(tour)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => log("whatsapp_click", "detail", tour.id)}
                >
                  <MessageCircle size={17} />
                  {tr("Спросить в WhatsApp", "Ask on WhatsApp")}
                </a>
                <button
                  type="button"
                  className="button"
                  onClick={() => open("request", tour)}
                >
                  {tr("Оставить заявку на сайте", "Book via website")}{" "}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {kind === "request" && tour && (
        <div className="dialog-body">
          <span className="eyeline">
            <MessageCircle size={14} />{" "}
            {tr("Прямая заявка менеджеру", "Direct agency inquiry")}
          </span>
          <h2>{tr("Запросить расчёт поездки", "Request your group quote")}</h2>
          <p className="dialog-lead">
            <strong>{tour.title}</strong> · {priceLabel(tour)}
          </p>
          <Inquiry key={tour.id} tour={tour} />
        </div>
      )}

      {(kind === "compare" || kind === "saved") && (
        <div className="dialog-body">
          <span className="eyeline">
            {kind === "saved"
              ? tr("Ваша подборка избранного", "Your saved shortlist")
              : tr("Наглядное сравнение", "Side-by-side comparison")}
          </span>
          <h2>
            {kind === "saved"
              ? tr("Сохранённые маршруты", "Saved tours")
              : tr("Сравнение маршрутов", "Compare itineraries")}
          </h2>
          <p>
            {tr(
              "Сравните длительность, ключевые локации и ориентир бюджета.",
              "Compare trip duration, stops, and guide pricing side by side.",
            )}
          </p>
          {!tours.length ? (
            <p className="notice">
              {tr(
                "Нажмите на сердечко на карточках маршрутов, чтобы собрать свою подборку для сравнения.",
                "Tap the heart icon on any tour card to save it here for comparison.",
              )}
            </p>
          ) : (
            <div className="comparegrid">
              {tours.slice(0, 12).map((t) => (
                <article key={t.id} className="compare-item">
                  <img src={"/photos/" + t.photo} alt={t.title} loading="lazy" />
                  <div>
                    <small>{duration(t.days)}</small>
                    <h3>{t.title}</h3>
                    <strong className="compare-price">{priceLabel(t)}</strong>
                    <p>{t.description}</p>
                    <p className="muted">
                      <MapPin size={15} /> {t.places}
                    </p>
                    <div className="compare-actions">
                      <button
                        type="button"
                        className="button"
                        onClick={() => open("detail", t)}
                      >
                        {tr("Открыть →", "Open →")}
                      </button>
                      <a
                        className="outline"
                        href={whatsappHref(t)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {kind === "match" && (
        <div className="dialog-body">
          <Matcher tours={tours} open={open} />
        </div>
      )}
    </dialog>
  );
}
