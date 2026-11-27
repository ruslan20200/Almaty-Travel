import {whatsappHref} from "./offer.js";
import React from "react";
import { ArrowUpRight } from "lucide-react";
import { t } from "./locale.js";

export default function Planning() {
  const questions = [
    [
      t("Где мы встретимся?", "Where will we meet?"),
      t(
        "Гид-водитель заберёт вашу группу у отеля в Алматы. Сообщите менеджеру адрес проживания, чтобы согласовать точку и время встречи.",
        "Your guide-driver picks up your group at your hotel in Almaty. Give the manager your address to agree on a meeting point and time.",
      ),
    ],
    [
      t(
        "Можно ли остаться у озёр на ночь?",
        "Can we spend the night near the lakes?",
      ),
      t(
        "В двухдневном маршруте после Чарына и Кольсая вы ночуете в селе Саты. На следующий день едете к Каинды. В Саты агентство предлагает гостевой дом или юрту. Жильё и питание согласуйте до бронирования.",
        "On the two-day tour, you stay in Saty village after visiting Charyn and Kolsai. The next day takes you to Kaindy. In Saty the agency offers a guest house or a yurt. Confirm your accommodation and meals before booking.",
      ),
    ],
    [
      t(
        "Сколько стоит поездка для моей группы?",
        "How much will our group pay?",
      ),
      t(
        "Откройте программу, укажите дату и количество гостей. Оставьте контакт для ответа. Менеджер проверит доступность и пришлёт расчёт для вашей группы.",
        "Open a tour, enter your date and group size, and leave your contact details. The manager will confirm availability and quote for your group.",
      ),
    ],
  ];
  return (
    <section className="planning">
      <figure>
        <img
          src="/photos/charyn-trip-yurt-interior.webp"
          loading="lazy"
          alt={t(
            "Внутри юрты с узорными стенами и открытой дверью",
            "Inside a yurt with patterned walls and an open door",
          )}
        />
      </figure>
      <div>
        <h2>{t("Перед поездкой", "Before you go")}</h2>
        {questions.map(([question, answer], i) => (
          <details key={i} open={i === 0}>
            <summary>
              {question}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
        <a className="link" href={whatsappHref()}>
          {t("Задать свой вопрос", "Ask the agency")} <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}
