const MODELS = [
  "models/gemini-3.1-flash-lite-preview",
  "models/gemini-3-flash-preview",
  "models/gemini-3.8-flash",
];

export async function askGeminiConcierge({ query, lang, tours, apiKey }) {
  if (!apiKey || !query || typeof query !== "string") return null;
  const cleanQuery = query.trim().slice(0, 500);
  if (cleanQuery.length < 2) return null;

  const catalogDigest = tours.map((t) => ({
    id: t.id,
    days: t.days,
    title: lang === "en" && t.en?.title ? t.en.title : t.title,
    places: lang === "en" && t.en?.places ? t.en.places : t.places,
    category: t.listing?.category || "tour",
    usd: t.listing?.amount || null,
  }));

  const prompt =
    (lang === "en"
      ? "You are the concierge of Kazakhstan Travel Agency (Almaty, est. 2011). Choose the SINGLE best matching tour `tourId` strictly from the JSON catalogue below for the guest's wish, and write a warm, concise, factual 2-sentence explanation (`reply` in English) plus 2-3 short bullet `highlights` (each <= 45 chars). If the guest asks for snowboarding, pick `snow-school`. Return ONLY JSON: {\"tourId\":\"...\",\"reply\":\"...\",\"highlights\":[\"...\",\"...\"]}.\n"
      : "Ты — персональный гид-консьерж Kazakhstan Travel Agency (Алматы, с 2011 года). Выбери ОДИН самый подходящий маршрут `tourId` СТРОГО из JSON-каталога ниже под запрос гостя и напиши живое, конкретное, дружелюбное объяснение в 2 предложениях (`reply` на русском языке) и 2–3 коротких пункта `highlights` (до 45 символов каждый), почему этот маршрут идеально подходит. Если просят сноуборд/обучение — выбирай `snow-school`. Верни ТОЛЬКО JSON: {\"tourId\":\"...\",\"reply\":\"...\",\"highlights\":[\"...\",\"...\"]}.\n") +
    "CATALOGUE:\n" +
    JSON.stringify(catalogDigest) +
    "\nGUEST WISH:\n" +
    cleanQuery;

  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(9500),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.25,
              responseMimeType: "application/json",
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
        },
      );
      if (!res.ok) continue;
      const payload = await res.json();
      const rawText =
        payload?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("") || "";
      if (!rawText) continue;
      const parsed = JSON.parse(rawText);
      const validTour = tours.find((t) => t.id === parsed.tourId);
      if (!validTour || typeof parsed.reply !== "string") continue;
      return {
        tourId: validTour.id,
        reply: parsed.reply.trim().slice(0, 600),
        highlights: Array.isArray(parsed.highlights)
          ? parsed.highlights
              .map((h) => String(h || "").trim())
              .filter(Boolean)
              .slice(0, 3)
          : [],
        engine: "gemini",
      };
    } catch {
      // Try next Gemini Flash model
    }
  }
  return null;
}
