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
export function validContact(contact) {
  if (contact === undefined) return true; // Earlier clients only prepared a WhatsApp message.
  if (!contact || typeof contact !== "object" || Array.isArray(contact))
    return false;
  const { name, phone, email, note } = contact;
  return (
    Object.keys(contact).every((key) =>
      ["name", "phone", "email", "note"].includes(key),
    ) &&
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.length <= 100 &&
    typeof phone === "string" &&
    phone.length <= 32 &&
    /^[+0-9() .-]+$/.test(phone) &&
    /^\d{7,15}$/.test(phone.replace(/\D/g, "")) &&
    typeof email === "string" &&
    email.length <= 254 &&
    (!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) &&
    typeof note === "string" &&
    note.length <= 1200
  );
}
export function checkInquiry(d, tours) {
  if (
    !validContact(d.contact) ||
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
