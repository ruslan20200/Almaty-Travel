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
  Compass,
  Heart,
  Users,
} from "lucide-react";
import { photoLabel, photoSrc, duration } from "./brand.jsx";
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
        new Promise((r) => setTimeout(r, 350)),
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
      setResult({ code, date, guests });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (result)
    return (
      <div className="notice">
        <h3>{tr("Заявка зарегистрирована", "Request saved")}</h3>
        <p>
          {tr("Номер обращения:", "Reference code:")}{" "}
          <strong>{result.code}</strong>.{" "}
          {tr(
            "Менеджер агентства уже видит ваши контакты и дату выезда.",
            "Our manager has received your contact details and preferred date.",
          )}
        </p>
        <a
          className="button wa-button"
          href={whatsappHref(
            tour,
            `${tr("Заявка", "Ref")} #${result.code} · ${result.date} · ${result.guests} ${tr("чел.", "guests")}`,
          )}
          target="_blank"
          rel="noreferrer"
          onClick={() => log("whatsapp_click", "request", tour.id)}
        >
          <MessageCircle size={16} />{" "}
          {tr("Написать менеджеру в WhatsApp", "Continue on WhatsApp")}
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
          {tr("Желаемая дата", "Departure date")}
          <input
            name="date"
            type="date"
            required
            min={today}
            defaultValue={today}
          />
        </label>
        <label>
          {tr("Число участников", "Group size")}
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
          {tr("Имя", "Full name")}
          <input
            name="name"
            autoComplete="name"
            maxLength={100}
            placeholder={tr("Как к вам обращаться", "Your name")}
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
        {tr("Email (по желанию)", "Email (optional)")}
        <input type="email" name="email" autoComplete="email" maxLength={254} />
      </label>
      <label>
        {tr(
          "Комментарий (отель, дети, пожелания по темпу)",
          "Notes (hotel, children, preferred pace)",
        )}
        <textarea name="note" maxLength={1200} rows={3} />
      </label>
      <p className="muted">
        {tr(
          "Менеджер проверит свободный экипаж на выбранную дату и пришлёт точный расчёт.",
          "Our team will confirm vehicle availability and send an exact quote for your group.",
        )}
      </p>
      <button className="button" disabled={busy}>
        {busy
          ? tr("Отправка…", "Sending…")
          : tr("Отправить заявку", "Send inquiry")}{" "}
        <ArrowRight size={15} />
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

const SAMPLE_WISHES = [
  [
    "Два дня на озёрах с ночёвкой в Саты без спешки",
    "Two days by the lakes with an overnight stay in Saty",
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
    [match, setMatch] = useState(undefined),
    [aiNote, setAiNote] = useState(null),
    [busy, setBusy] = useState(false);

  async function runMatch(text) {
    const q = String(text || "").trim();
    if (q.length < 3) return;
    setWish(q);
    setBusy(true);
    setAiNote(null);
    log("recommend", "routes");
    try {
      const res = await request("ai-match", {
        method: "POST",
        data: { query: q, lang: tr("ru", "en") },
      });
      const picked = res?.tourId && tours.find((t) => t.id === res.tourId);
      if (picked) {
        setMatch(picked);
        setAiNote({
          reply: res.reply,
          highlights: res.highlights || [],
          gemini: true,
        });
        return;
      }
    } catch {} finally {
      setBusy(false);
    }
    setMatch(recommend(q, tours));
  }

  return (
    <div className="matcher-box">
      <span className="eyeline">
        <Compass size={14} />{" "}
        {tr("GEMINI КОНСЬЕРЖ · ПОДБОР МАРШРУТА", "GEMINI CONCIERGE · ROUTE MATCHER")}
      </span>
      <h2>
        {tr(
          "Опишите, сколько у вас дней и что хочется увидеть",
          "Tell us how many days you have and what you want to see",
        )}
      </h2>
      <p className="muted">
        {tr(
          "Gemini проанализирует ваши пожелания по темпу, компании и сезону и подберёт оптимальную программу из 34 маршрутов агентства.",
          "Gemini analyses your timeframe, group, and season to recommend the best itinerary from our 34 agency routes.",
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
              disabled={busy}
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
          {tr("Ваш запрос", "Your request")}
          <textarea
            required
            minLength="3"
            maxLength="500"
            value={wish}
            onChange={(e) => {
              setWish(e.target.value);
              setMatch(undefined);
              setAiNote(null);
            }}
            placeholder={tr(
              "Например: прилетаем вчетвером на выходные, хотим к озёрам без спешки и переночевать в юрте или покататься на сноуборде",
              "For example: visiting for the weekend with 4 friends, want mountain lakes with a yurt stay or snowboard lessons",
            )}
          />
        </label>
        <button className="button" disabled={busy}>
          {busy
            ? tr("Гид-консьерж подбирает маршрут…", "Concierge is matching your route…")
            : tr("Подобрать маршрут с Gemini", "Find matching tour with Gemini")}{" "}
          <ArrowRight size={15} />
        </button>
      </form>
      {match === null && !busy && (
        <p role="status" className="notice">
          {tr(
            "Уточните количество дней (1, 2, 3, 4) или название места (Кольсай, Чарын, Актау, Шымбулак).",
            "Try specifying the number of days (1–4) or a place name (Kolsai, Charyn, Aktau).",
          )}
        </p>
      )}
      {match && (
        <div className="notice match-card" role="status">
          {aiNote?.reply && (
            <div className="adaptation-callout">
              <p>{aiNote.reply}</p>
            </div>
          )}
          {aiNote?.highlights?.length > 0 && (
            <div className="dialog-badges" style={{ marginBottom: 12 }}>
              {aiNote.highlights.map((h, i) => (
                <span key={i} className="badge-pill">
                  ✓ {h}
                </span>
              ))}
            </div>
          )}
          <div className="match-card-row">
            <img
              src={photoSrc(match.photo)}
              alt={match.title}
              onError={(e) => {
                e.currentTarget.src = "/photos/kaindy.webp";
              }}
            />
            <div>
              <small>
                {duration(match.days)} · {priceLabel(match)}
              </small>
              <h3>{match.title}</h3>
              <p>{match.description}</p>
              {match.id === "snow-school" ? (
                <a
                  className="button"
                  href="https://snow-school-uctk.onrender.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tr("Открыть Snow School ↗", "Open Snow School ↗")}
                </a>
              ) : (
                <button
                  type="button"
                  className="button"
                  onClick={() => open("detail", match)}
                >
                  {tr("Открыть маршрут →", "Open itinerary →")}
                </button>
              )}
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
      <div className="dialog-frame">
        <button
          ref={heading}
          type="button"
          aria-label={tr("Закрыть окно", "Close dialog")}
          className="close"
          onClick={() => closeTopLayer(ref.current, close)}
        >
          <X size={19} />
        </button>

        {kind === "detail" && tour && (
          <>
            <div className="detail-hero">
              <img
                key={tour.photo}
                className="detail-image"
                src={photoSrc(tour.photo)}
                alt={photoLabel(tour.photo) || tour.title}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/photos/charyn-valley-of-castles.webp";
                }}
              />
              <div className="detail-hero-shade" />
              {onToggleSave && (
                <button
                  type="button"
                  className={"save-fab" + (isSaved ? " is-saved" : "")}
                  onClick={() => onToggleSave(tour.id)}
                  aria-label={
                    isSaved
                      ? tr("Убрать из избранного", "Remove from saved")
                      : tr("Сохранить в избранное", "Save tour")
                  }
                >
                  <Heart size={17} fill={isSaved ? "currentColor" : "none"} />
                </button>
              )}
            </div>

            <div className="dialog-body">
              <div className="dialog-badges">
                <span className="badge-pill">
                  <CalendarDays size={13} /> {duration(tour.days)}
                </span>
                <span className="badge-pill">
                  {categoryName(tour.listing?.category)}
                </span>
              </div>
              <h2>{tour.title}</h2>
              <p className="dialog-lead">{tour.description}</p>
              <p className="muted">
                <MapPin size={15} /> {tour.places}
              </p>

              <div className="dialog-price-panel">
                <div>
                  <small>{tr("Ориентир стоимости", "Programme rate")}</small>
                  <strong className="dialog-price-main">
                    {priceLabel(tour)}
                  </strong>
                  {splitPriceLabel(tour, groupSize) && (
                    <span className="dialog-split-line">
                      {splitPriceLabel(tour, groupSize)}
                    </span>
                  )}
                </div>
                {tour.listing?.amount && tour.id !== "snow-school" && (
                  <div className="dialog-group-calc">
                    <span>
                      <Users size={14} /> {tr("Группа:", "Group:")}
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
                    "Данные из прайса агентства (проверено 27.11.2026). Итоговый расчёт зависит от даты и состава группы.",
                    "Published agency guide rate (checked 27 Nov 2026). Exact quote confirmed for your date and group.",
                  )}{" "}
                  <a
                    className="link"
                    target="_blank"
                    rel="noreferrer"
                    href={tour.listing.priceSource}
                  >
                    {tr("Первоисточник ↗", "Source ↗")}
                  </a>
                </p>
              )}

              <h3>{tr("Маршрут и расписание", "Itinerary")}</h3>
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
                    "Описание на almaty-travel.kz ↗",
                    "Original page on almaty-travel.kz ↗",
                  )}
                </a>
              )}

              {tour.listing?.category === "tour" && (
                <>
                  <h3>{tr("Организация поездки", "Included arrangements")}</h3>
                  <p>
                    {tour.listing.jeepPackage
                      ? tr(
                          "В базовый пакет включены внедорожник 4×4 с топливом, услуги гида-водителя, питьевая вода и экологические сборы нацпарков. Размещение в Саты и питание согласуются под вашу группу.",
                          "Includes a prepared 4×4 SUV with fuel, guide-driver, drinking water, and national park fees. Lodging and meals are arranged to suit your group.",
                        )
                      : tr(
                          "Индивидуальная подача к отелю в Алматы и сопровождение по маршруту. Входные билеты и обед уточняются при подтверждении.",
                          "Private hotel pickup in Almaty and full route guidance. Entry tickets and meals confirmed upon booking.",
                        )}
                  </p>
                </>
              )}

              {tour.id === "snow-school" ? (
                <a
                  className="button"
                  href="https://snow-school-uctk.onrender.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tr("Перейти на сайт Snow School ↗", "Open Snow School website ↗")}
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
                    <MessageCircle size={16} />
                    {tr("Написать в WhatsApp", "Ask on WhatsApp")}
                  </a>
                  <button
                    type="button"
                    className="button"
                    onClick={() => open("request", tour)}
                  >
                    {tr("Оставить заявку на сайте", "Request quote")}{" "}
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {kind === "request" && tour && (
          <div className="dialog-body dialog-body-padded">
            <span className="eyeline">
              <MessageCircle size={14} />{" "}
              {tr("ЗАЯВКА В АГЕНТСТВО", "DIRECT INQUIRY")}
            </span>
            <h2>{tr("Запросить точный расчёт", "Request exact group quote")}</h2>
            <p className="dialog-lead">
              <strong>{tour.title}</strong> · {priceLabel(tour)}
            </p>
            <Inquiry key={tour.id} tour={tour} />
          </div>
        )}

        {(kind === "compare" || kind === "saved") && (
          <div className="dialog-body dialog-body-padded">
            <span className="eyeline">
              {kind === "saved"
                ? tr("ИЗБРАННЫЕ МАРШРУТЫ", "SAVED SHORTLIST")
                : tr("СРАВНЕНИЕ ПРОГРАММ", "COMPARE ITINERARIES")}
            </span>
            <h2>
              {kind === "saved"
                ? tr("Отложенные варианты", "Saved tours")
                : tr("Сравнение по дням и точкам", "Compare routes & pricing")}
            </h2>
            {!tours.length ? (
              <p className="notice">
                {tr(
                  "Отметьте сердечком понравившиеся карточки в каталоге, чтобы сравнить их здесь.",
                  "Save tour cards using the heart button to compare them side by side.",
                )}
              </p>
            ) : (
              <div className="comparegrid">
                {tours.slice(0, 12).map((t) => (
                  <article key={t.id} className="compare-item">
                    <img
                      src={photoSrc(t.photo)}
                      alt={t.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "/photos/kaindy.webp";
                      }}
                    />
                    <div>
                      <small>{duration(t.days)}</small>
                      <h3>{t.title}</h3>
                      <strong className="compare-price">{priceLabel(t)}</strong>
                      <p>{t.description}</p>
                      <p className="muted">
                        <MapPin size={14} /> {t.places}
                      </p>
                      <div className="compare-actions">
                        <button
                          type="button"
                          className="button"
                          onClick={() => open("detail", t)}
                        >
                          {tr("Программа →", "Open →")}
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
          <div className="dialog-body dialog-body-padded">
            <Matcher tours={tours} open={open} />
          </div>
        )}
      </div>
    </dialog>
  );
}
