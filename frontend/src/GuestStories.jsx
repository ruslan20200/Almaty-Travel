import React from "react";
import { ArrowUpRight, ArrowRight, HeartHandshake, Star } from "lucide-react";
import { t } from "./locale.js";

const STORIES = [
  {
    photo: "/photos/joy-snowboarder.jpg",
    pos: "50% 18%",
    tagRu: "Шымбулак · Зима",
    tagEn: "Shymbulak · Winter",
    titleRu: "Первый спуск с видом на четырехтысячники",
    titleEn: "First run overlooking 4,000m peaks",
    textRu:
      "Утром забрали у отеля, подобрали снаряжение и уже к полудню поднялись выше облаков.",
    textEn:
      "Picked up at the hotel in the morning, fitted gear, and rode above the clouds by noon.",
    tourId: "shymbulak",
  },
  {
    photo: "/photos/charyn-shuttle-passenger.webp",
    pos: "50% 22%",
    tagRu: "Чарын · Индивидуально",
    tagEn: "Charyn · Private 4×4",
    titleRu: "Хайкинг в своём темпе для гостей из Германии",
    titleEn: "Custom hiking pace for guests from Germany",
    textRu:
      "В ноябре гости попросили больше пеших троп — гид перестроил тайминг под прогулку по каньону.",
    textEn:
      "When guests from Germany asked for more trail time in November, the guide reshaped the day around hiking.",
    tourId: "charyn",
    ig: "https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/",
  },
  {
    photo: "/photos/joy-friends.jpg",
    pos: "50% 20%",
    tagRu: "Компания друзей",
    tagEn: "Friends getaway",
    titleRu: "Весь внедорожник — только для своих",
    titleEn: "The entire 4×4 just for your crew",
    textRu:
      "Музыка в дороге, остановки на горячий чай и живые фотографии без спешки за группой.",
    textEn:
      "Your music on the road, tea stops whenever you like, and candid photos with zero rush.",
    tourId: "overnight",
  },
  {
    photo: "/photos/charyn-eagle-handler.webp",
    pos: "50% 25%",
    tagRu: "Традиции кочевников",
    tagEn: "Nomadic heritage",
    titleRu: "Встреча с беркутчи и ночёвка в юрте",
    titleEn: "Meeting an eagle hunter & yurt stay",
    textRu:
      "Живое знакомство с культурой Казахстана, домашняя кухня в Саты и звёздное небо у гор.",
    textEn:
      "Authentic encounters with Kazakh culture, home-cooked meals in Saty, and starry mountain nights.",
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
      <div className="stories-header">
        <div>
          <span className="eyeline">
            <HeartHandshake size={14} />{" "}
            {t("Живые люди · Живые эмоции", "Real People · Real Joy")}
          </span>
          <h2>
            {t(
              "Главное в наших турах — счастливые глаза гостей",
              "What matters most — happy faces on every journey",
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
            <Star size={15} fill="currentColor" className="star-gold" />{" "}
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
          <article className="story-card" key={i}>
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
                  {t("Смотреть маршрут", "See this route")}{" "}
                  <ArrowRight size={15} />
                </button>
                {s.ig && (
                  <a
                    className="story-ext"
                    href={s.ig}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("Пост ↗", "Post ↗")}
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div id="agency" className="agency-banner">
        <div className="agency-banner-copy">
          <span className="eyeline">Kazakhstan Travel Agency · Almaty</span>
          <h3>
            {t(
              "15 лет показываем Алматы и область так, как показывали бы близким друзьям",
              "15 years of showing Almaty the way we show it to close friends",
            )}
          </h3>
          <p>
            {t(
              "С 2011 года мы возим индивидуальные группы на подготовленных внедорожниках 4×4. Никаких случайных попутчиков: водитель-гид забирает вас у дверей отеля, помогает с лучшими ракурсами для фото и подстраивает остановки под погоду и ваше настроение.",
              "Since 2011 we have run private journeys in prepared 4×4 vehicles. No strangers on board: your guide-driver meets you at your hotel door, knows the best photo angles, and adapts every stop to the weather and your mood.",
            )}
          </p>
          <div className="agency-actions">
            <a className="button" href="#routes">
              {t("Перейти к каталогу (34 тура)", "Browse all 34 tours")}{" "}
              <ArrowRight size={16} />
            </a>
            <a
              className="link"
              href="https://www.instagram.com/kazakhstan_travel/p/DfRVpZBDHS9/"
              target="_blank"
              rel="noreferrer"
            >
              {t("История поездки в Instagram", "Read guest story on Instagram")}{" "}
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="agency-portraits">
          <img
            className="portrait-tall"
            src="/photos/joy-snow-laugh.jpg"
            alt={t("Радость гостей в горах Алматы", "Happy guest in Almaty mountains")}
            loading="lazy"
          />
          <img
            className="portrait-wide"
            src="/photos/joy-horse-girl.webp"
            alt={t("Конная прогулка с гидом", "Horse riding tour")}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
