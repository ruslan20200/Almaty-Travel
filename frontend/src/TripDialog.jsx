import { categoryName, priceLabel, whatsappHref } from "./offer.js";
import { t as tr } from "./locale.js";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  X,
  MapPin,
  CalendarDays,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { photoLabel, duration } from "./brand.jsx";
import { request } from "./api.js";
import { visit, log } from "./tracking.js";
import { recommend } from "./recommend.js";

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
        message:
          tr(
            "Здравствуйте! Интересует тур «",
            "Hello! I’m interested in the tour “",
          ) +
          tour.title +
          tr("». Дата: ", "”. Date: ") +
          date +
          tr(", гостей: ", ", guests: ") +
          guests +
          tr(
            ". Подскажите стоимость и наличие мест. Номер запроса: ",
            ". Please confirm the price and availability. Request number: ",
          ) +
          code,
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
        <h3>{tr("Заявка сохранена", "Request received")}</h3>
        <p>
          {tr("Номер заявки", "Request number")} <strong>{result.code}</strong>.{" "}
          {tr(
            "Менеджер может связаться с вами по указанным контактам.",
            "The manager can use your contact details to follow up.",
          )}
        </p>
        <a
          className="button"
          href={whatsappHref(tour)}
          target="_blank"
          rel="noreferrer"
          onClick={() => log("whatsapp_click", "request", tour.id)}
        >
          <MessageCircle size={17} /> {tr("Открыть WhatsApp", "Open WhatsApp")}
        </a>
        <p>
          <small>
            {tr(
              "Можно также обсудить детали в WhatsApp.",
              "You can also discuss your trip on WhatsApp.",
            )}
          </small>
        </p>
      </div>
    );
  return (
    <form
      onSubmit={submit}
      aria-label={tr("Заявка на поездку", "Trip request")}
    >
      <div className="formrow">
        <label>
          {tr("Дата выезда", "Departure date")}
          <input name="date" type="date" required min={today} />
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
          {tr("Имя", "Name")}
          <input name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label>
          {tr("Телефон для связи", "Contact phone")}
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={32}
            required
          />
        </label>
      </div>
      <label>
        {tr("Email (необязательно)", "Email (optional)")}
        <input type="email" name="email" autoComplete="email" maxLength={254} />
      </label>
      <label>
        {tr("Пожелания (необязательно)", "Requests (optional)")}
        <textarea name="note" maxLength={1200} rows={3} />
      </label>
      <p className="muted">
        {tr(
          "Имя, контакты и пожелания поступят в кабинет менеджера. Он подтвердит цену и доступность для вашей группы.",
          "Your name, contact details and requests will go to the manager, who will confirm the price and availability.",
        )}
      </p>
      <button className="button" disabled={busy}>
        {busy
          ? tr("Подготавливаем…", "Preparing…")
          : tr("Оставить заявку", "Submit request")}{" "}
        <ArrowRight size={16} />
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Matcher({ tours, open }) {
  const [wish, setWish] = useState(""),
    [match, setMatch] = useState(undefined);
  return (
    <>
      <Sparkles />
      <h2>
        {tr("Как вы хотите провести поездку?", "What would you like to do?")}
      </h2>
      <p>
        {tr(
          "Подбор по пожеланиям среди программ агентства.",
          "Tell us what you enjoy and we will look for a match in the tour catalogue.",
        )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setMatch(recommend(wish, tours));
          log("recommend", "routes");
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
              "Например, два дня у озёр с ночёвкой в Саты",
              "For example, two days by the lakes with a night in Saty",
            )}
          />
        </label>
        <button className="button">
          {tr("Подобрать тур", "Find my tour")} <ArrowRight size={16} />
        </button>
      </form>
      {match === null && (
        <p role="status">
          {tr(
            "Точного совпадения нет. Уточните число дней или название места.",
            "No close match yet. Try a number of days or a place name.",
          )}
        </p>
      )}
      {match && (
        <div className="notice" role="status">
          <small>{duration(match.days)}</small>
          <h3>{match.title}</h3>
          <p>{match.description}</p>
          <button className="link" onClick={() => open("detail", match)}>
            {tr("Посмотреть программу →", "See itinerary →")}
          </button>
        </div>
      )}
    </>
  );
}

export default function TripDialog({ view, tours, open, close }) {
  const ref = useRef(null),
    heading = useRef(null);
  useEffect(() => {
    ref.current.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    ref.current.scrollTop = 0;
    heading.current.focus();
  }, [view]);
  const { kind, tour } = view;
  return (
    <dialog
      ref={ref}
      aria-label={
        kind === "compare"
          ? tr("Сравнение маршрутов", "Compare itineraries")
          : tour?.title || tr("Подбор тура", "Tour finder")
      }
      data-section={kind === "match" ? "routes" : kind}
      data-tour={tour?.id || ""}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <button
        ref={heading}
        aria-label={tr("Закрыть", "Close")}
        className="close"
        onClick={close}
      >
        <X size={20} />
      </button>
      {kind === "detail" && (
        <>
          <img
            className="detail-image"
            src={"/photos/" + tour.photo}
            alt={photoLabel(tour.photo)}
          />
          <div className="dialog-body">
            <small>
              <CalendarDays size={15} /> {duration(tour.days)} ·{" "}
              {categoryName(tour.listing?.category)}
            </small>
            <h2>{tour.title}</h2>
            <p>{tour.description}</p>
            <p className="muted">
              <MapPin size={16} /> {tour.places}
            </p>
            <h3>{tr("Программа", "Itinerary")}</h3>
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
                  "Программа на сайте агентства ↗",
                  "Original itinerary from the agency (RU) ↗",
                )}
              </a>
            )}
            <h3>{tr("Стоимость", "Pricing")}</h3>
            <strong>{priceLabel(tour)}</strong>
            {tour.listing?.priceSource && !tour.rate && (
              <p>
                {tr(
                  "Сумма в каталоге агентства на 27.11.2026. Единица расчёта не указана. Итог для ваших дат и группы подтвердит менеджер.",
                  "Listed on 27 Nov 2026. The catalogue does not specify a pricing unit. Ask for a quote for your date and group.",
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
            {tour.listing?.category === "tour" && (
              <>
                <h3>{tr("Условия поездки", "Trip arrangements")}</h3>
                <p>
                  {tour.listing.jeepPackage
                    ? tr(
                        "В базовую программу входят внедорожник с дорожными расходами, гид-водитель, питьевая вода и сборы нацпарков. Питание и проживание согласуются отдельно или в составе пакета.",
                        "The base programme includes a 4×4 and road costs, a guide-driver, drinking water and national park fees. Meals and lodging are arranged separately or as a package.",
                      )
                    : tr(
                        "Уточните точку встречи, питание, входные билеты и проживание при подтверждении программы.",
                        "Confirm the meeting point, meals, admission fees and accommodation when booking.",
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
              <div className="cover-actions">
                <a
                  className="button"
                  href={whatsappHref(tour)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => log("whatsapp_click", "detail", tour.id)}
                >
                  <MessageCircle size={16} />
                  {tr("Обсудить в WhatsApp", "Chat on WhatsApp")}
                </a>
                <button className="link" onClick={() => open("request", tour)}>
                  {tr("Оставить заявку", "Request this experience")}{" "}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </>
      )}
      {kind === "request" && (
        <div className="dialog-body">
          <MessageCircle />
          <h2>{tr("Запросить стоимость", "Request a quote")}</h2>
          <p>{tour.title}</p>
          <Inquiry key={tour.id} tour={tour} />
        </div>
      )}
      {kind === "compare" && (
        <div className="dialog-body">
          <h2>{tr("Сравнение маршрутов", "Compare itineraries")}</h2>
          <p>
            {tr(
              "Посмотрите, как число дней меняет программу.",
              "See what each extra day adds to your trip.",
            )}
          </p>
          <div className="comparegrid">
            {tours.map((t) => (
              <article key={t.id}>
                <small>{duration(t.days)}</small>
                <h3>{t.title}</h3>
                <strong>{priceLabel(t)}</strong>
                <p>{t.description}</p>
                <p>
                  <MapPin size={16} /> {t.places}
                </p>
                <button className="link" onClick={() => open("detail", t)}>
                  {tr("Программа →", "Itinerary →")}
                </button>
              </article>
            ))}
          </div>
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
