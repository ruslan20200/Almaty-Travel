const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export const stages = ["received", "quoted", "booked", "lost"];
export function checkEvent(data, tours) {
  if (
    !uuid.test(data.id) ||
    !uuid.test(data.visit) ||
    ![
      "home",
      "routes",
      "agency",
      "contacts",
      "detail",
      "compare",
      "request",
    ].includes(data.section) ||
    ![
      "page_view",
      "tour_view",
      "compare",
      "engaged",
      "whatsapp_click",
      "recommend",
    ].includes(data.kind) ||
    (data.tour && !tours.includes(data.tour))
  )
    return null;
  const seconds = data.kind === "engaged" ? data.seconds : 0;
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > 30) return null;
  return {
    seconds,
    source: ["Instagram", "Поиск", "Прямой", "Другая ссылка"].includes(
      data.source,
    )
      ? data.source
      : "Прямой",
  };
}
export function checkInquiry(d, tours) {
  if (
    !uuid.test(d.requestId) ||
    (d.visit && !uuid.test(d.visit)) ||
    !tours.includes(d.tour) ||
    !Number.isInteger(d.guests) ||
    d.guests < 1 ||
    d.guests > 50 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(d.date)
  )
    return false;
  const day = new Date(d.date + "T00:00:00Z");
  return (
    Number.isFinite(+day) &&
    day.toISOString().slice(0, 10) === d.date &&
    d.date >= new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10)
  );
}
