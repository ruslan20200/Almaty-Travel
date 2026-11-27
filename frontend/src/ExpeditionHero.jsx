import React from "react";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { photoLabel } from "./brand.jsx";
import { t } from "./locale.js";

export default function ExpeditionHero({ home, onMatch }) {
  const suffix = t("из Алматы", "from Almaty");
  return (
    <div className="cover">
      <div className="masthead wrap">
        <div className="masthead-title">
          <div className="cover-place">
            <MapPin size={15} aria-hidden="true" />
            {t("Казахстан · Алматинская область", "Kazakhstan · Almaty region")}
          </div>
          <h1>
            {home.title.endsWith(suffix) ? (
              <>
                {home.title.slice(0, -suffix.length).trim()} <em>{suffix}</em>
              </>
            ) : (
              home.title
            )}
          </h1>
        </div>
        <div className="masthead-summary">
          <p>{home.description}</p>
          <div className="cover-actions">
            <a className="button" href="#routes">
              {t("Найти маршрут", "Explore tours")} <ArrowDownRight size={17} />
            </a>
            <button className="link" onClick={onMatch}>
              {t("Помочь с выбором", "Help me choose")}{" "}
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="cover-window">
        <img
          src={"/photos/" + home.photo}
          alt={
            home.photo === "charyn-hiking-view.webp"
              ? t(
                  "Путешественник на тропе между скалами Чарынского каньона",
                  "A traveller on a trail between the cliffs of Charyn Canyon",
                )
              : photoLabel(home.photo)
          }
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
