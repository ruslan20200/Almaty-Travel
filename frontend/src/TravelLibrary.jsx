import React, { useState } from "react";
import albums from "./albums.json";
import { t } from "./locale.js";

const guides = [
  [
    "kolsai-kaindy-one-or-two-days",
    "Озёра за день или с ночёвкой?",
    "One day or overnight at the lakes?",
    "Экспресс занимает день с раннего утра до позднего вечера. Если важнее время у воды, выбирайте программу с ночёвкой в Саты.",
    "The express leaves early and returns late. Choose an overnight stay in Saty if you want more time by the water.",
  ],
  [
    "charyn-walking-and-day-trip",
    "Сколько идти пешком в Чарыне?",
    "How much walking is there in Charyn?",
    "В двухдневной программе с озёрами указан спуск на 2,5 км. В отдельной поездке в каньон темп и остановки можно согласовать с гидом.",
    "The two-day lake itinerary includes a 2.5 km descent. On the canyon day trip discuss the pace and stops with your guide.",
  ],
  [
    "yurt-stay-kolsai",
    "Что уточнить перед ночёвкой в юрте?",
    "What should I check before a yurt stay?",
    "Уточните расположение лагеря, удобства внутри, питание и трансфер. В заявке укажите даты и число гостей.",
    "Confirm the camp location, private facilities, meals and transfers. Include dates and party size in your request.",
  ],
  [
    "booking-private-tour-from-almaty",
    "Как согласовать поездку?",
    "How do I confirm my trip?",
    "Выберите программу и оставьте дату, число гостей и телефон. Менеджер согласует стоимость и условия. Для обсуждения маршрута также доступен WhatsApp.",
    "Choose an itinerary and leave your date, group size and phone number. The manager confirms the price and terms. You can also discuss the route on WhatsApp.",
  ],
];
function Album({ album }) {
  const [shown, setShown] = useState(12);
  const title = t(album.title, album.en);
  return (
    <>
      <p>
        {title} · {album.photos.length}
      </p>
      <div className="archive-grid">
        {album.photos.slice(0, shown).map((key, i) => (
          <a
            href={"/albums/" + key + ".webp"}
            key={key}
            target="_blank"
            rel="noreferrer"
          >
            <img
              loading="lazy"
              src={"/albums/" + key + ".webp"}
              alt={title + " · " + (i + 1)}
            />
          </a>
        ))}
      </div>
      {shown < album.photos.length && (
        <button className="outline" onClick={() => setShown(shown + 12)}>
          {t("Ещё фотографии", "More photos")}
        </button>
      )}
      <a className="link" target="_blank" rel="noreferrer" href={album.source}>
        {t("Оригинал альбома ↗", "Original album ↗")}
      </a>
    </>
  );
}
export default function TravelLibrary() {
  const [id, setId] = useState(albums[0]?.id),
    [browse, setBrowse] = useState(false);
  const album = albums.find((a) => a.id === id);
  return (
    <section className="kind-directory" id="travel-guide">
      <h2>{t("Путеводитель", "Travel guide")}</h2>
      {guides.map(([slug, ru, en, desc, english]) => (
        <details key={slug}>
          <summary>{t(ru, en)}</summary>
          <p>{t(desc, english)}</p>
          <a
            className="link"
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.almaty-travel.kz/" +
              t("ru", "en") +
              "/guide/" +
              slug +
              "/"
            }
          >
            {t("Подробнее у агентства ↗", "Agency guide ↗")}
          </a>
        </details>
      ))}
      <details onToggle={(e) => setBrowse(e.currentTarget.open)}>
        <summary>
          {t("Фотоальбомы мест и поездок", "Places and trip photo albums")} ·{" "}
          {albums.length}
        </summary>
        {browse && (
          <>
            <label className="catalogue-field">
              {t("Выберите альбом", "Choose an album")}
              <select value={id} onChange={(e) => setId(e.target.value)}>
                {albums.map((a) => (
                  <option value={a.id} key={a.id}>
                    {t(a.title, a.en)}
                  </option>
                ))}
              </select>
            </label>
            <Album key={id} album={album} />
          </>
        )}
      </details>
    </section>
  );
}
