import WhatsAppSettings from "./WhatsAppSettings.jsx";
import React, { useEffect, useState } from "react";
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
            <label>Цена и единица расчёта (пусто — использовать источник)<input maxLength={240} {...field("rate")} /></label>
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
        <details className="translations"><summary>Английский перевод</summary>
          {[
            ["title","Название на английском",140],
            ["description","Описание на английском",1600],
            ...(entry.id === "home" ? [] : [["rate","Цена на английском",240],["places","Места на английском",180],["program","Программа на английском",4000]]),
          ].map(([key,label,max]) => <label key={key}>{label}
            <textarea maxLength={max} value={form.en?.[key] ?? ""} onChange={e => setForm({...form, en: {...form.en, [key]: e.target.value}})} />
          </label>)}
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
  const [period,setPeriod]=useState(0);
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      setData(await request("editor/sales?days="+period, { key: token }));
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
      <label>Период отчёта<select value={period} onChange={e=>setPeriod(Number(e.target.value))}><option value={0}>Всё время</option><option value={7}>7 дней</option><option value={30}>30 дней</option><option value={90}>90 дней</option></select></label><button className="outline" onClick={refresh}>
        Обновить данные
      </button>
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
                  <th>Переходы в WhatsApp, визиты</th><th>Обращения</th><th>Брони</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((t) => {
                  const row = data.routes.find((r) => r.tour === t.id);
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{row?.views || 0}</td>
                      <td>{row?.clicks || 0}</td><td>{data.outcomes.find(r=>r.tour===t.id)?.confirmed||0}</td><td>{data.outcomes.find(r=>r.tour===t.id)?.booked||0}</td>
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
          <h2>Последний раздел визита</h2>
          {data.exits.length ? (
            data.exits.map((r) => (
              <p key={r.section}>
                {areas[r.section]} · {r.n}
              </p>
            ))
          ) : (
            <p>Появится после 30 минут бездействия.</p>
          )}
          <h2>Запросы стоимости</h2>
          <p>
            Откройте контакты гостя и обновите статус после разговора.
          </p>
          {data.leads.length ? (
            data.leads.map((l) => (
              <div className="panel" key={l.code}>
                <strong>{l.code}</strong>
                {l.contact && <details><summary>Контакты и пожелания</summary><p>{l.contact.name} · {l.contact.phone}</p><p>{l.contact.email}</p><p>{l.contact.note}</p></details>}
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
export default function Editor() {
  const [token, setToken] = useState(""),
    [items, setItems] = useState(null),
    [error, setError] = useState(""),
    [tab, setTab] = useState("content");
  async function reload() {
    setItems(await request("editor/content", { key: token }));
  }
  return (
    <main className="admin">
      <Logo />
      <h1>Кабинет агентства</h1>
      {!items ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await reload();
              setError("");
            } catch (err) {
              setError(err.message);
            }
          }}
        >
          <label>
            Ключ редактора
            <input
              type="password"
              autoComplete="current-password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          <button className="button">Войти</button>
        </form>
      ) : (
        <>
          <div className="pills">
            <button aria-pressed={tab==="whatsapp"} onClick={()=>setTab("whatsapp")}>WhatsApp</button>
            <button
              aria-pressed={tab === "content"}
              onClick={() => setTab("content")}
            >
              Материалы
            </button>
            <button
              aria-pressed={tab === "sales"}
              onClick={() => setTab("sales")}
            >
              Аналитика и продажи
            </button>
            <button
              onClick={() => {
                setToken("");
                setItems(null);
                setTab("content");
              }}
            >
              Выйти
            </button>
          </div>
          {tab === "whatsapp" ? <WhatsAppSettings token={token} /> : tab === "sales" ? (
            <Sales token={token} items={items} />
          ) : (
            <>
              <button
                className="outline"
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
                Добавить маршрут
              </button>
              <p>
                Изменения видны гостям после публикации. Откройте материал,
                чтобы отредактировать его.
              </p>
              {items.map((entry) => (
                <Entry
                  key={entry.id + "-" + entry.version}
                  entry={entry}
                  token={token}
                  reload={reload}
                />
              ))}
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <p>
        <a className="link" href="/" target="_blank" rel="noreferrer">
          Посмотреть сайт ↗
        </a>
      </p>
    </main>
  );
}
