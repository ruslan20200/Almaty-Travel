// Multinomial Naive Bayes over character trigrams, trained on short example wishes.
const samples = {
  express: [
    "one day trip early start back to the city in the evening quick lakes canyon",
    "только один день вечером вернуться в город",
    "быстро увидеть озёра и каньон без ночёвки",
    "экспресс насыщенный маршрут с утра до вечера",
    "успеть за день ранний выезд",
  ],
  overnight: [
    "two days weekend overnight guest house family slow walk by the lakes Saty",
    "хочу с ночёвкой в саты без спешки",
    "два дня на озёрах каинды кольсай прогулка",
    "спокойно провести выходные с семьёй",
    "переночевать в гостевом доме возле озера",
  ],
  expedition: [
    "three days lake to singing dune sunset Aktau mountains Basshi Saty",
    "три дня озёра и бархан",
    "успеть увидеть горы актау и озёра за три дня",
    "закат у бархана басши и саты",
  ],
  ring: [
    "four day golden ring long expedition national parks Altyn Emel and desert",
    "несколько дней в национальных парках",
    "хочу увидеть поющий бархан и горы актау",
    "длинная экспедиция алтын эмель пустыня",
    "золотое кольцо четыре дня через степи",
  ],
};
function features(text) {
  return (
    text
      .toLowerCase()
      .replaceAll("ё", "е")
      .match(/[а-яa-z0-9]+/g) || []
  ).flatMap((word) => {
    const s = "^" + word + "$";
    return Array.from({ length: s.length - 2 }, (_, i) => s.slice(i, i + 3));
  });
}
const vocab = new Set(),
  models = {};
for (const [id, examples] of Object.entries(samples)) {
  const words = features(examples.join(" ")),
    counts = new Map();
  for (const w of words) {
    counts.set(w, (counts.get(w) || 0) + 1);
    vocab.add(w);
  }
  models[id] = { counts, total: words.length };
}
export function recommend(query, tours) {
  const days = query
    .toLowerCase()
    .match(
      /(?:^|\s)([1-9]|one|two|three|four|six|шесть|один|одного|два|двух|три|четыре)\s*(?:день|дня|дней|days?\b)/,
    );
  const limit = days
    ? Number(days[1]) ||
      { six:6, шесть:6, one: 1, two: 2, three: 3, four: 4, один: 1, одного: 1, два: 2, двух: 2, три: 3, четыре: 4 }[days[1]]
    : null;
  const pool = tours.filter((t) => !limit || t.days === limit);
  if (!pool.length) return null;
  const ignored = new Set(["хочу","дней","тура","день","озера","два","хотим","days","want","with","tour","from","three","four","have"]);
  const words = (query.toLowerCase().replaceAll("ё","е").match(/[а-яa-z]{4,}/g)||[]).filter(w=>!ignored.has(w));
  const ranked = pool.map(t => {
    const title = (t.title+" "+t.places).toLowerCase().replaceAll("ё","е");
    const score = words.filter(w=>title.includes(w.slice(0, Math.max(4,w.length-1)))).length;
    return {t,score};
  }).sort((a,b)=>b.score-a.score);
  if (ranked[0]?.score && ranked[0].score > (ranked[1]?.score || 0)) return ranked[0].t;
  const tokens = features(query).filter((w) => vocab.has(w));
  if (tokens.length < 2 && !limit) return null;
  const score = (t) => {
    const m = models[t.id];
    return m
      ? tokens.reduce(
          (sum, k) =>
            sum +
            Math.log(((m.counts.get(k) || 0) + 1) / (m.total + vocab.size)),
          0,
        )
      : -Infinity;
  };
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}
