import React, { useState } from "react";
import { Camera, BookOpen, ArrowUpRight } from "lucide-react";
import albums from "./albums.json";
import { t } from "./locale.js";

const guides = [
  [
    "kolsai-kaindy-one-or-two-days",
    "Озёра за 1 день или за 2 дня с ночёвкой?",
    "One day or overnight at the lakes?",
    "Экспресс идёт с 06:00 до 23:00. Если хотите выехать в 08:00, встретить закат и спокойно погулять у воды — выбирайте 2 дня с ночёвкой в Саты.",
    "The express runs 06:00–23:00. For an 08:00 departure, sunset views, and unhurried lakeside walks, pick the 2-day stay in Saty.",
  ],
  [
    "charyn-walking-and-day-trip",
    "Сколько идти пешком в Чарынском каньоне?",
    "How much walking is there in Charyn?",
    "Спуск по Долине замков до реки Чарын — около 2,5 км по пологой тропе. Обратно к смотровой площадке курсируют парковые внедорожники.",
    "Walking down the Valley of Castles to the river is ~2.5 km on a gentle path, with park shuttles available back up.",
  ],
  [
    "yurt-stay-kolsai",
    "Как устроена ночёвка в юрте или гостевом доме?",
    "What is a yurt or guest house stay like?",
    "В селе Саты работают тёплые семейные гостевые дома с душем и домашней кухней, а в тёплый сезон — традиционные войлочные юрты.",
    "Saty village offers warm family guest houses with showers and home cooking, plus authentic felt yurts in warmer months.",
  ],
  [
    "booking-private-tour-from-almaty",
    "Как проходит согласование и бронь?",
    "How do booking and confirmation work?",
    "Оставьте заявку на сайте или напишите в WhatsApp. Менеджер проверит свободный экипаж на вашу дату и подтвердит стоимость.",
    "Submit an inquiry or message us on WhatsApp. Our manager confirms 4×4 availability for your date and finalises your quote.",
  ],
];

export default function TravelLibrary() {
  const [selectedId, setSelectedId] = useState(albums[2]?.id || albums[0]?.id);
  const [shown, setShown] = useState(8);
  const currentAlbum = albums.find((a) => a.id === selectedId) || albums[0];
  const currentTitle = t(currentAlbum.title, currentAlbum.en);

  return (
    <section className="library-section" id="travel-guide">
      <div className="library-header" data-reveal>
        <div>
          <span className="eyeline">
            04 · <Camera size={13} />{" "}
            {t("ФОТОАРХИВ ЭКСПЕДИЦИЙ", "EXPEDITION PHOTO ARCHIVE")}
          </span>
          <h2>
            {t(
              "22 альбома и 402 документальных снимка с маршрутов",
              "22 albums & 402 documentary shots from the road",
            )}
          </h2>
        </div>
        <p>
          {t(
            "Настоящие фотографии из поездок агентства по озёрам, каньонам и перевалам — без ретуши и стоковых картинок.",
            "Authentic agency photographs across lakes, canyons, and mountain passes — zero stock imagery.",
          )}
        </p>
      </div>

      <div
        className="album-strip"
        role="tablist"
        aria-label={t("Фотоальбомы", "Photo albums")}
        data-reveal
      >
        {albums.map((a) => {
          const active = a.id === currentAlbum.id;
          return (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={"album-chip" + (active ? " is-active" : "")}
              onClick={() => {
                setSelectedId(a.id);
                setShown(8);
              }}
            >
              <img
                src={"/albums/" + a.photos[0] + ".webp"}
                alt=""
                loading="lazy"
              />
              <span>{t(a.title, a.en)}</span>
              <small>{a.photos.length}</small>
            </button>
          );
        })}
      </div>

      <div className="album-showcase" data-reveal>
        <div className="album-meta-bar">
          <strong>
            {currentTitle} · {currentAlbum.photos.length}{" "}
            {t("кадров", "photos")}
          </strong>
          <a
            className="link"
            target="_blank"
            rel="noreferrer"
            href={currentAlbum.source}
          >
            {t("Альбом на almaty-travel.kz ↗", "Original album ↗")}
          </a>
        </div>
        <div className="archive-grid" key={currentAlbum.id}>
          {currentAlbum.photos.slice(0, shown).map((key, i) => (
            <a
              className="archive-thumb"
              href={"/albums/" + key + ".webp"}
              key={key}
              target="_blank"
              rel="noreferrer"
            >
              <img
                loading="lazy"
                src={"/albums/" + key + ".webp"}
                alt={currentTitle + " · " + (i + 1)}
              />
            </a>
          ))}
        </div>
        {shown < currentAlbum.photos.length && (
          <button
            type="button"
            className="outline"
            onClick={() => setShown(shown + 12)}
          >
            {t("Загрузить ещё снимки", "Load more photos")} (
            {currentAlbum.photos.length - shown})
          </button>
        )}
      </div>

      <div className="guide-cards-wrap" data-reveal>
        <div className="guide-heading">
          <BookOpen size={17} />
          <h3>
            {t(
              "Практические ответы по маршрутам",
              "Practical route notes",
            )}
          </h3>
        </div>
        <div className="guide-cards">
          {guides.map(([slug, ru, en, desc, english]) => (
            <article className="guide-card" key={slug}>
              <h4>{t(ru, en)}</h4>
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
                {t("Читать полностью", "Read guide")} <ArrowUpRight size={14} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
