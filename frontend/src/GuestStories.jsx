import React from "react";
import { ArrowUpRight, ArrowRight, Star } from "lucide-react";
import { t } from "./locale.js";

const STORIES = [
  {
    photo: "/photos/joy-snowboarder.jpg",
    pos: "50% 18%",
    tagRu: "Шымбулак · Зима",
    tagEn: "Shymbulak · Winter",
    titleRu: "Утренний выезд к снежным склонам Алатау",
    titleEn: "Morning run above the clouds at Shymbulak",
    textRu:
      "Встретили у отеля, помогли с подбором снаряжения и провели день на верхних трассах.",
    textEn:
      "Picked up at the hotel, fitted equipment, and spent the day on high alpine runs.",
    tourId: "shymbulak",
  },
  {
    photo: "/photos/charyn-shuttle-passenger.webp",
    pos: "50% 22%",
    tagRu: "Чарын · Индивидуально",
    tagEn: "Charyn · Private 4×4",
    titleRu: "Пеший маршрут для гостей из Германии",
    titleEn: "Custom hiking day for guests from Germany",
    textRu:
      "В ноябре путешественники попросили больше времени на тропах — программу выстроили вокруг хайкинга.",
    textEn:
      "When guests from Germany asked for longer trail walks in November, the guide tailored the whole day.",
    tourId: "charyn",
    ig: "https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/",
  },
  {
    photo: "/photos/joy-friends.jpg",
    pos: "50% 20%",
    tagRu: "Поездка с друзьями",
    tagEn: "Friends trip",
    titleRu: "Своя машина, свой плейлист и темп",
    titleEn: "Your own vehicle, playlist, and schedule",
    textRu:
      "Остановки на смотровых площадках без привязки к расписанию больших экскурсионных групп.",
    textEn:
      "Stop at any viewpoint for tea and photos without waiting on large group buses.",
    tourId: "overnight",
  },
  {
    photo: "/photos/charyn-eagle-handler.webp",
    pos: "50% 25%",
    tagRu: "Культура и быт",
    tagEn: "Local culture",
    titleRu: "Знакомство с беркутчи и вечер в Саты",
    titleEn: "Meeting an eagle hunter & night in Saty",
    textRu:
      "Живые встречи с людьми региона, домашний ужин и ночёвка у подножия Кунгей-Алатау.",
    textEn:
      "Authentic local hospitality, home-cooked dinner, and quiet mountain nights in Saty.",
    tourId: "expedition",
  },
];

export default function GuestStories({ onOpenTourId }) {
  return (
    <section
      id="guest-stories"
      data-section="agency"
      className="stories-section wrap"
    >
      <div className="stories-header" data-reveal>
        <div>
          <span className="eyeline">
            03 · {t("ГОСТИ И ЖИВЫЕ ИСТОРИИ", "GUESTS & REAL STORIES")}
          </span>
          <h2>
            {t(
              "Люди и эмоции из настоящих поездок агентства",
              "Real faces and moments from our journeys",
            )}
          </h2>
        </div>
        <div className="stories-links">
          <a
            className="outline"
            href="https://maps.app.goo.gl/5MTxgYuDsBBvLiHL9"
            target="_blank"
            rel="noreferrer"
          >
            <Star size={14} fill="currentColor" className="star-gold" />{" "}
            {t("Отзывы на Google Картах ↗", "Google Maps Reviews ↗")}
          </a>
          <a
            className="outline"
            href="https://www.instagram.com/kazakhstan_travel/"
            target="_blank"
            rel="noreferrer"
          >
            Instagram @kazakhstan_travel ↗
          </a>
        </div>
      </div>

      <div className="stories-grid">
        {STORIES.map((s, i) => (
          <article
            className="story-card"
            key={i}
            data-reveal
            style={{ "--delay": `${i * 70}ms` }}
          >
            <div className="story-photo">
              <img
                src={s.photo}
                alt={t(s.titleRu, s.titleEn)}
                style={{ objectPosition: s.pos }}
                loading="lazy"
              />
              <span className="story-tag">{t(s.tagRu, s.tagEn)}</span>
            </div>
            <div className="story-body">
              <h3>{t(s.titleRu, s.titleEn)}</h3>
              <p>{t(s.textRu, s.textEn)}</p>
              <div className="story-foot">
                <button
                  type="button"
                  className="link"
                  onClick={() => onOpenTourId(s.tourId)}
                >
                  {t("Смотреть маршрут", "Open itinerary")}{" "}
                  <ArrowRight size={14} />
                </button>
                {s.ig && (
                  <a
                    className="story-ext"
                    href={s.ig}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("Оригинал ↗", "Post ↗")}
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div id="agency" className="agency-banner" data-reveal>
        <div className="agency-banner-copy">
          <span className="eyeline">KAZAKHSTAN TRAVEL AGENCY · ALMATY</span>
          <h3>
            {t(
              "С 2011 года проводим частные экспедиции по Алматы и Алматинской области",
              "Organising private 4×4 expeditions from Almaty since 2011",
            )}
          </h3>
          <p>
            {t(
              "Мы не собираем случайные сборные автобусы. Водитель-гид встречает вашу группу у отеля на подготовленном внедорожнике, подсказывает лучшие точки для съёмки и гибко выстраивает день под погоду и ваши силы.",
              "We never crowd strangers onto buses. Your guide-driver meets your party at your hotel in a prepared 4×4, shares the best vantage points, and adapts each stop to weather and energy.",
            )}
          </p>
          <div className="agency-actions">
            <a className="button" href="#routes">
              {t("Выбрать программу", "Choose an itinerary")}{" "}
              <ArrowRight size={15} />
            </a>
            <a
              className="link"
              href="https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/"
              target="_blank"
              rel="noreferrer"
            >
              {t("Дневник поездок в Instagram", "Trip journal on Instagram")}{" "}
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="agency-portraits">
          <img
            src="/photos/joy-snow-laugh.jpg"
            alt={t("Зимний отдых в горах Алматы", "Winter joy in Almaty")}
            loading="lazy"
          />
          <img
            src="/photos/joy-horse-girl.webp"
            alt={t("Конные маршруты с гидом", "Guided horse riding")}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
