export const defaults = {
  phone: "77079401755",
  ru: "Здравствуйте! Интересует тур «{tour}». Маршрут: {places}. Стоимость: {price}. Подскажите доступные даты и условия для нашей группы.",
  en: "Hello! I am interested in {tour}. Route: {places}. Price: {price}. Please confirm available dates and terms for our group.",
};
export function normalizeSettings(value) {
  if (!value || typeof value !== "object") return null;
  let phone = String(value.phone || "").replace(/[+() .-]/g, "");
  if (/^8\d{10}$/.test(phone)) phone = "7" + phone.slice(1);
  if (!/^[1-9]\d{6,14}$/.test(phone)) return null;
  if (
    ![value.ru, value.en].every(
      (v) => typeof v === "string" && v.trim() && v.length <= 2000,
    )
  )
    return null;
  return { phone, ru: value.ru.trim(), en: value.en.trim() };
}
export function whatsappLink(settings, fields, lang) {
  const template = lang === "en" ? settings.en : settings.ru;
  const text = template.replace(
    /\{(tour|places|price)\}/g,
    (_, key) => fields[key] || "",
  );
  return (
    "https://wa.me/" + settings.phone + "?text=" + encodeURIComponent(text)
  );
}
