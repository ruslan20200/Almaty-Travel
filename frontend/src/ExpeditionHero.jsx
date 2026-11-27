import React, { useState } from "react";
import { ArrowDownRight, ArrowUpRight, MapPin, Compass } from "lucide-react";
import { photos } from "./brand.jsx";

export default function ExpeditionHero({ home, onMatch }) {
  const [selected, setSelected] = useState(0);
  const frames = [
    ...new Set([
      home.photo,
      "kaindy.webp",
      "dune.jpg",
      "charyn-river-panorama.webp",
    ]),
  ].slice(0, 3);
  const current = frames[selected];
  const suffix = "из Алматы";
  const split = home.title.endsWith(suffix);
  return (
    <div className="expedition">
      <div className="exp-copy">
        <span className="exp-locator">
          <i />
          Алматинская область, Казахстан
        </span>
        <h1>
          {split ? (
            <>
              {home.title.slice(0, -suffix.length).trim()} <span>{suffix}</span>
            </>
          ) : (
            home.title
          )}
        </h1>
        <p>{home.description}</p>
        <div className="exp-actions">
          <a href="#routes" className="exp-primary">
            Найти маршрут <ArrowDownRight size={18} />
          </a>
          <button className="exp-secondary" onClick={onMatch}>
            Помочь с выбором <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
      <div className="exp-atlas">
        <div className="exp-frame">
          <img
            key={current}
            src={"/photos/" + current}
            alt={photos[current]}
            fetchPriority="high"
          />
          <Compass className="exp-compass" size={33} />
          <span className="exp-pin">
            <MapPin size={15} />
            {photos[current]}
          </span>
        </div>
        <div className="exp-selector" aria-label="Фотографии мест">
          {frames.map((photo, i) => (
            <button
              key={photo}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              <img src={"/photos/" + photo} alt="" />
              <span>{photos[photo]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
