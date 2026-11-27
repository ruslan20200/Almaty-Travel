import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,

  X,
  MapPin,
  CalendarDays,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { photos, duration } from "./brand.jsx";
import { request } from "./api.js";
import { visit, log } from "./tracking.js";
import { recommend } from "./recommend.js";

function Inquiry({ tour }) {
  const [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const attempt = useRef({signature:null,id:null});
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
      const signature=JSON.stringify([tour.id,date,guests]);
      if(attempt.current.signature!==signature) attempt.current={signature,id:crypto.randomUUID()};
      const { code } = await request("inquiry", {
        method: "POST",
        data: { tour: tour.id, date, guests, requestId:attempt.current.id, visit: visit() },
      });
      setResult({
        code,
        message:
          "Здравствуйте! Интересует тур «" +
          tour.title +
          "». Дата: " +
          date +
          ", гостей: " +
          guests +
          ". Подскажите стоимость и наличие мест. Номер запроса: " +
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
        <h3>Сообщение готово</h3>
        <p>{result.message}</p>
        <a
          className="button"
          href={
            "https://wa.me/77775259885?text=" +
            encodeURIComponent(result.message)
          }
          target="_blank"
          rel="noreferrer"
          onClick={() => log("whatsapp_click", "request", tour.id)}
        >
          <MessageCircle size={17} /> Открыть WhatsApp
        </a>
        <p>
          <small>
            Нажмите «Отправить» в WhatsApp, чтобы менеджер получил запрос.
          </small>
        </p>
        <button className="link" onClick={() => setResult(null)}>
          Изменить условия
        </button>
      </div>
    );
  return (
    <form onSubmit={submit}>
      <div className="formrow">
        <label>
          Дата выезда
          <input name="date" type="date" required min={today} />
        </label>
        <label>
          Количество гостей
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
      <p className="muted">
        Менеджер рассчитает стоимость под вашу группу и дату.
      </p>
      <button className="button" disabled={busy}>
        {busy ? "Подготавливаем…" : "Подготовить сообщение"}{" "}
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
      <h2>Как вы хотите провести поездку?</h2>
      <p>Подбор по пожеланиям среди программ агентства.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setMatch(recommend(wish, tours));
          log("recommend", "routes");
        }}
      >
        <label>
          Ваши пожелания
          <textarea
            required
            minLength="3"
            maxLength="500"
            value={wish}
            onChange={(e) => {
              setWish(e.target.value);
              setMatch(undefined);
            }}
            placeholder="Например, два дня у озёр с ночёвкой в Саты"
          />
        </label>
        <button className="button">
          Подобрать тур <ArrowRight size={16} />
        </button>
      </form>
      {match === null && (
        <p role="status">
          Точного совпадения нет. Уточните число дней или название места.
        </p>
      )}
      {match && (
        <div className="notice" role="status">
          <small>{duration(match.days)}</small>
          <h3>{match.title}</h3>
          <p>{match.description}</p>
          <button className="link" onClick={() => open("detail", match)}>
            Посмотреть программу →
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
          ? "Сравнение маршрутов"
          : tour?.title || "Подбор тура"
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
        aria-label="Закрыть"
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
            alt={photos[tour.photo]}
          />
          <div className="dialog-body">
            <small>
              <CalendarDays size={15} /> {duration(tour.days)} · Частный тур
            </small>
            <h2>{tour.title}</h2>
            <p>{tour.description}</p>
            <p className="muted">
              <MapPin size={16} /> {tour.places}
            </p>
            <h3>Программа</h3>
            <ol className="itinerary">
              {tour.program
                .split("\n")
                .filter(Boolean)
                .map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
            </ol>
            <h3>В стоимость входят</h3>
            <p>
              Внедорожник, гид-водитель, трансфер из отеля, вход в нацпарки и
              вода. Питание и проживание согласуются отдельно.
            </p>
            <button className="button" onClick={() => open("request", tour)}>
              Узнать стоимость <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}
      {kind === "request" && (
        <div className="dialog-body">
          <MessageCircle />
          <h2>Запросить стоимость</h2>
          <p>{tour.title}</p>
          <Inquiry key={tour.id} tour={tour} />
        </div>
      )}
      {kind === "compare" && (
        <div className="dialog-body">
          <h2>Сравнение маршрутов</h2>
          <p>Посмотрите, как число дней меняет программу.</p>
          <div className="comparegrid">
            {tours.map((t) => (
              <article key={t.id}>
                <small>{duration(t.days)}</small>
                <h3>{t.title}</h3>
                <p>{t.description}</p>
                <p>
                  <MapPin size={16} /> {t.places}
                </p>
                <button className="link" onClick={() => open("detail", t)}>
                  Программа →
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
