import WhatsAppSettings from "./WhatsAppSettings.jsx";
import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Lock, LogOut, ExternalLink } from "lucide-react";
import { request } from "./api.js";
import { Logo, photos } from "./brand.jsx";

function Entry({ entry, token, reload }) {
  const [form, setForm] = useState(entry),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const edited = JSON.stringify(form) !== JSON.stringify(entry);
  function field(name) {
    return {
      value: form[name] ?? (name === "priority" ? form.position * 10 : ""),
      onChange: (e) =>
        setForm({
          ...form,
          [name]:
            name === "days" || name === "priority"
              ? Number(e.target.value)
              : e.target.value,
        }),
    };
  }
  async function submit(publish, archive = false) {
    setBusy(true);
    setError("");
    try {
      await request(
        "editor/content/" +
          entry.id +
          (archive ? "/archive" : publish ? "/publish" : ""),
        {
          key: token,
          method: publish ? "POST" : "PUT",
          data: publish ? { version: entry.version } : form,
        },
      );
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel">
      <summary>
        {entry.title} ·{" "}
        <small>
          {!entry.visible
            ? "Скрыто"
            : entry.changed
              ? "Есть черновик"
              : "Опубликовано"}
        </small>
      </summary>
      <fieldset disabled={busy}>
        <label>
          Заголовок
          <input maxLength={140} {...field("title")} />
        </label>
        <label>
          Описание
          <textarea maxLength={1600} {...field("description")} />
        </label>
        <label>
          Фотография
          <select {...field("photo")}>
            {Object.entries(photos).map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {entry.id !== "home" && (
          <>
            <div className="formrow">
              <label>
                Число дней (0 — по согласованию)
                <input type="number" min="0" max="14" {...field("days")} />
              </label>
              <label>
                Места по маршруту
                <input maxLength={180} {...field("places")} />
              </label>
            </div>
            <label>
              Цена и единица расчёта (пусто — использовать источник)
              <input maxLength={240} {...field("rate")} />
            </label>
            <label>
              Порядок в каталоге (меньше — раньше)
              <input type="number" min="0" max="9999" {...field("priority")} />
            </label>
            <label>
              Программа · каждый день с новой строки
              <textarea maxLength={4000} {...field("program")} />
            </label>
          </>
        )}
        <details className="translations">
          <summary>Английский перевод</summary>
          {[
            ["title", "Название на английском", 140],
            ["description", "Описание на английском", 1600],
            ...(entry.id === "home"
              ? []
              : [
                  ["rate", "Цена на английском", 240],
                  ["places", "Места на английском", 180],
                  ["program", "Программа на английском", 4000],
                ]),
          ].map(([key, label, max]) => (
            <label key={key}>
              {label}
              <textarea
                maxLength={max}
                value={form.en?.[key] ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    en: { ...form.en, [key]: e.target.value },
                  })
                }
              />
            </label>
          ))}
        </details>
        <button
          className="button"
          disabled={!edited}
          onClick={() => submit(false)}
        >
          Сохранить черновик
        </button>
        <button
          className="outline"
          disabled={edited || !entry.changed}
          onClick={() => submit(true)}
        >
          Опубликовать
        </button>
        {entry.id !== "home" && entry.visible && (
          <button
            className="outline"
            disabled={edited}
            onClick={() => submit(true, true)}
          >
            Скрыть из каталога
          </button>
        )}
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </details>
  );
}

const labels = {
  prepared: "Сообщение подготовлено",
  received: "Диалог получен",
  quoted: "Расчёт отправлен",
  booked: "Бронь",
  lost: "Закрыто без брони",
};
const areas = {
  routes: "Каталог",
  home: "Главная",
  request: "Запрос стоимости",
  detail: "Карточка тура",
  contacts: "Контакты",
  agency: "Агентство",
  compare: "Сравнение",
};

function Sales({ token, items }) {
  const [period, setPeriod] = useState(0);
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      setData(await request("editor/sales?days=" + period, { key: token }));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    refresh();
  }, [period]);
  async function status(code, value) {
    setBusy(true);
    try {
      await request("editor/lead", {
        key: token,
        method: "PUT",
        data: { code, status: value },
      });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const tours = items.filter((t) => t.id !== "home");
  return (
    <section>
      <div className="sales-toolbar">
        <label>
          Период отчёта
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
          >
            <option value={0}>Всё время</option>
            <option value={7}>7 дней</option>
            <option value={30}>30 дней</option>
            <option value={90}>90 дней</option>
          </select>
        </label>
        <button className="outline" onClick={refresh}>
          Обновить данные
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <div className="stats">
            {[
              [data.visits, "Визиты"],
              [data.totals.prepared, "Подготовлено запросов"],
              [data.totals.confirmed, "Получено обращений"],
              [data.totals.booked, "Брони"],
            ].map(([n, s]) => (
              <div key={s}>
                <strong>{n}</strong>
                {s}
              </div>
            ))}
          </div>
          <h2>Интерес к турам</h2>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Маршрут</th>
                  <th>Визиты с просмотром</th>
                  <th>Переходы в WhatsApp</th>
                  <th>Обращения</th>
                  <th>Брони</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((t) => {
                  const row = data.routes.find((r) => r.tour === t.id);
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{row?.views || 0}</td>
                      <td>{row?.clicks || 0}</td>
                      <td>
                        {data.outcomes.find((r) => r.tour === t.id)?.confirmed ||
                          0}
                      </td>
                      <td>
                        {data.outcomes.find((r) => r.tour === t.id)?.booked || 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="formrow">
            <div>
              <h2>Источники</h2>
              {data.sources.length ? (
                data.sources.map((r) => (
                  <p key={r.source}>
                    {r.source} · {r.n}
                  </p>
                ))
              ) : (
                <p>Пока нет визитов с согласием на статистику.</p>
              )}
            </div>
            <div>
              <h2>Внимание к разделам</h2>
              {data.sections.length ? (
                data.sections.map((r) => (
                  <p key={r.section}>
                    {areas[r.section]} · {r.seconds} с
                  </p>
                ))
              ) : (
                <p>Ожидаем первые интервалы просмотра.</p>
              )}
            </div>
          </div>
          <h2>Запросы стоимости</h2>
          <p className="muted">
            Откройте контакты гостя и обновите статус после разговора.
          </p>
          {data.leads.length ? (
            data.leads.map((l) => (
              <div className="panel" key={l.code}>
                <strong>{l.code}</strong>
                {l.contact && (
                  <details>
                    <summary>Контакты и пожелания</summary>
                    <p>
                      {l.contact.name} · {l.contact.phone}
                    </p>
                    {l.contact.email && <p>{l.contact.email}</p>}
                    {l.contact.note && <p>{l.contact.note}</p>}
                  </details>
                )}
                <p>
                  {tours.find((t) => t.id === l.tour)?.title} · {l.date} ·
                  гостей: {l.guests}
                </p>
                <label>
                  Статус запроса
                  <select
                    value={l.status}
                    disabled={busy}
                    onChange={(e) => status(l.code, e.target.value)}
                  >
                    {Object.entries(labels).map(([v, s]) => (
                      <option key={v} value={v} disabled={v === "prepared"}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))
          ) : (
            <p>Здесь появятся запросы, подготовленные на сайте.</p>
          )}
        </>
      )}
    </section>
  );
}

function readStoredSession() {
  try {
    return sessionStorage.getItem("almaty-editor-token") || "";
  } catch {
    return "";
  }
}

export default function Editor() {
  const [token, setToken] = useState(readStoredSession),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [busy, setBusy] = useState(false),
    [items, setItems] = useState(null),
    [error, setError] = useState(""),
    [tab, setTab] = useState("content");

  async function reload(activeToken = token) {
    setItems(await request("editor/content", { key: activeToken }));
  }

  useEffect(() => {
    if (token && !items) {
      reload(token).catch(() => {
        setToken("");
        try {
          sessionStorage.removeItem("almaty-editor-token");
        } catch {}
      });
    }
  }, []);

  async function handleSignIn(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await request("editor/login", {
        method: "POST",
        data: { username: username.trim(), password },
      });
      setToken(res.token);
      try {
        sessionStorage.setItem("almaty-editor-token", res.token);
      } catch {}
      await reload(res.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    setToken("");
    setItems(null);
    setPassword("");
    setTab("content");
    try {
      sessionStorage.removeItem("almaty-editor-token");
    } catch {}
  }

  return (
    <main className="admin">
      <div className="admin-topbar">
        <Logo />
        <a className="outline" href="/" target="_blank" rel="noreferrer">
          Открыть сайт <ExternalLink size={15} />
        </a>
      </div>

      {!items ? (
        <section className="signin-card">
          <div className="signin-head">
            <span className="eyeline">
              <Lock size={14} /> Доступ для сотрудников
            </span>
            <h1>Вход в кабинет агентства</h1>
            <p className="muted">
              Введите рабочий логин и пароль сотрудника для управления турами,
              WhatsApp и заявками.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="signin-form">
            <div className="field-block">
              <label htmlFor="editor-username">Логин (никнейм)</label>
              <input
                id="editor-username"
                name="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                placeholder="admin"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="field-block">
              <label htmlFor="editor-password">Пароль</label>
              <div className="password-wrap">
                <input
                  id="editor-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? "Скрыть пароль" : "Показать пароль"
                  }
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  <span>{showPassword ? "Скрыть" : "Показать"}</span>
                </button>
              </div>
            </div>

            {error && <p role="alert">{error}</p>}

            <button type="submit" className="button signin-submit" disabled={busy}>
              {busy ? "Входим…" : "Войти в кабинет"}
            </button>
          </form>
        </section>
      ) : (
        <>
          <div className="admin-header-row">
            <h1>Управление сайтом и заявками</h1>
            <button type="button" className="outline" onClick={signOut}>
              <LogOut size={15} /> Выйти
            </button>
          </div>

          <div className="pills">
            <button
              type="button"
              aria-pressed={tab === "content"}
              onClick={() => setTab("content")}
            >
              Материалы ({items.length - 1})
            </button>
            <button
              type="button"
              aria-pressed={tab === "whatsapp"}
              onClick={() => setTab("whatsapp")}
            >
              Шаблон и номер WhatsApp
            </button>
            <button
              type="button"
              aria-pressed={tab === "sales"}
              onClick={() => setTab("sales")}
            >
              Аналитика и заявки
            </button>
          </div>

          {tab === "whatsapp" ? (
            <WhatsAppSettings token={token} />
          ) : tab === "sales" ? (
            <Sales token={token} items={items} />
          ) : (
            <>
              <div className="admin-actions-bar">
                <button
                  type="button"
                  className="button"
                  onClick={async () => {
                    try {
                      await request("editor/create", {
                        key: token,
                        method: "POST",
                        data: {},
                      });
                      await reload();
                    } catch (e) {
                      setError(e.message);
                    }
                  }}
                >
                  + Добавить маршрут
                </button>
                <span className="muted">
                  Изменения видны посетителям сразу после нажатия «Опубликовать».
                </span>
              </div>
              {items.map((entry) => (
                <Entry
                  key={entry.id + "-" + entry.version}
                  entry={entry}
                  token={token}
                  reload={() => reload()}
                />
              ))}
            </>
          )}
        </>
      )}
    </main>
  );
}
