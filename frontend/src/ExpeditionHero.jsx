import React, { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { photoLabel } from "./brand.jsx";
import { t } from "./locale.js";
export default function ExpeditionHero({ home, onMatch }) {
  const [index, setIndex] = useState(0);
  const frames = [
    ...new Set([
      home.photo,
      "kolsai-sunset.webp",
      "charyn-hiking-view.webp",
      "dune.jpg",
    ]),
  ].slice(0, 3);
  const current = frames[index];
  const suffix = t("из Алматы", "from Almaty");
  const split = home.title.endsWith(suffix);
  function move(step) {
    setIndex((i) => (i + step + frames.length) % frames.length);
  }
  return (
    <div className="cover">
      <div className="cover-copy">
        <div className="cover-place">
          <MapPin size={16} />
          {t("Казахстан · Алматинская область", "Kazakhstan · Almaty region")}
        </div>
        <h1>
          {split ? (
            <>
              {home.title.slice(0, -suffix.length).trim()}
              <em>{suffix}</em>
            </>
          ) : (
            home.title
          )}
        </h1>
        <p>{home.description}</p>
        <div className="cover-actions">
          <a href="#routes">
            {t("Найти маршрут", "Explore tours")} <ArrowDownRight size={19} />
          </a>
          <button onClick={onMatch}>
            {t("Помочь с выбором", "Help me choose")} <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
      <figure className="cover-frame">
        <img
          key={current}
          src={"/photos/" + current}
          srcSet={
            current === "charyn-shuttle-passenger.webp"
              ? "/photos/charyn-shuttle-passenger-small.webp 480w, /photos/charyn-shuttle-passenger.webp 1200w"
              : undefined
          }
          sizes="(max-width: 680px) 100vw, 53vw"
          alt={
            current === "charyn-shuttle-passenger.webp"
              ? t(
                  "Улыбающийся путешественник в открытой машине в Чарынском каньоне",
                  "A smiling traveller in an open vehicle at Charyn Canyon",
                )
              : photoLabel(current)
          }
          fetchPriority="high"
        />
        <figcaption>
          <span aria-live="polite">
            <small>
              {t("Из фотоальбома агентства", "From the agency’s album")}
            </small>
            {photoLabel(current)}
          </span>
          <div className="frame-controls">
            <button
              aria-label={t("Предыдущая фотография", "Previous photo")}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label={t("Следующая фотография", "Next photo")}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
