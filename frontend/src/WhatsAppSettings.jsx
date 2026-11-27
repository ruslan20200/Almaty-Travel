import React, { useEffect, useState } from "react";
import { request } from "./api.js";
export default function WhatsAppSettings({ token }) {
  const [form, setForm] = useState(null),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    request("editor/settings", { key: token })
      .then(setForm)
      .catch((e) => setError(e.message));
  }, [token]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      setForm(
        await request("editor/settings", {
          key: token,
          method: "PUT",
          data: form,
        }),
      );
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>WhatsApp</h2>
      {form && (
        <form aria-label="Настройки WhatsApp" onSubmit={submit}>
          <label>
            Номер WhatsApp
            <input
              type="tel"
              required
              maxLength={32}
              value={form.phone}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, phone: e.target.value });
              }}
            />
          </label>
          <p>
            Можно указать 87079401755 или +77079401755. Номер сохранится в
            международном формате.
          </p>
          <p>
            В шаблоне доступны поля {"{tour}"}, {"{places}"} и {"{price}"}.
          </p>
          <label>
            Сообщение на русском
            <textarea
              required
              maxLength={2000}
              value={form.ru}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, ru: e.target.value });
              }}
            />
          </label>
          <label>
            Сообщение на английском
            <textarea
              required
              maxLength={2000}
              value={form.en}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, en: e.target.value });
              }}
            />
          </label>
          <button className="button" disabled={busy}>
            {busy ? "Сохраняем…" : "Сохранить настройки"}
          </button>
          {saved && (
            <p role="status">
              Номер и сообщения сохранены. Новые переходы используют эти
              настройки.
            </p>
          )}
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
