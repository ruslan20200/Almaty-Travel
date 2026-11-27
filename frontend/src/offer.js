import { t } from "./locale.js";
const categories = {
  tour: ["Экскурсии", "Tours"],
  active: ["Активный отдых", "Outdoor activities"],
  air: ["Полёты", "Scenic flights"],
  winter: ["Зима", "Winter sports"],
  service: ["Услуги и проживание", "Services and stays"],
};
export function categoryName(key) {
  return t(...(categories[key] || categories.tour));
}
export function priceLabel(item) {
  if (item.rate) return item.rate;
  if (item.id === "snow-school")
    return t(
      "Групповой урок · 25 000 ₸ за человека",
      "Group lesson · 25,000 KZT per person",
    );
  if (item.listing?.amount)
    return t("Ориентир · ", "Guide price · ") + item.listing.amount + " USD";
  return t("Цена по запросу", "Price on request");
}
export function matchesQuery(item, query) {
  const norm = (text) => text.toLocaleLowerCase().replaceAll("ё", "е");
  const haystack = norm(
    [item.title, item.places, item.description, item.program].join(" "),
  );
  return norm(query)
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function whatsappHref(tour) { return "/api/whatsapp?lang="+t("ru","en")+(tour ? "&tour="+encodeURIComponent(tour.id) : ""); }
