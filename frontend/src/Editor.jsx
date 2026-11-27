import WhatsAppSettings from "./WhatsAppSettings.jsx";
import React, { useEffect, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ExternalLink,
  Monitor,
  Smartphone,
  Upload,
  Plus,
  Layers,
  BarChart3,
  MessageCircle,
  Check,
  EyeOff as HideIcon,
  RefreshCw,
} from "lucide-react";
import { request } from "./api.js";
import { Logo, photos, photoSrc } from "./brand.jsx";
import { priceLabel } from "./offer.js";
import "./studio.css";

const STAGE_LABELS = {
  prepared: "Черновик WhatsApp",
  received: "Новая заявка",
  quoted: "Расчёт отправлен",
  booked: "Бронь подтверждена",
  lost: "Отказ",
};

const AREA_LABELS = {
  routes: "Каталог и планировщик",
  home: "Первый экран",
  request: "Окно заявки",
  detail: "Карточка маршрута",
  contacts: "Контакты",
  agency: "Истории гостей",
  compare: "Сравнение",
};

async function compressUploadedImage(file) {
  const bitmapUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const img = new Image();
  img.src = bitmapUrl;
  await img.decode();
  const maxW = 860;
  const scale = Math.min(1, maxW / img.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  let dataUrl = canvas.toDataURL("image/webp", 0.82);
  if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > 320000) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.78);
  }
  return dataUrl;
}

function SalesDashboard({ token, items }) {
  const [period, setPeriod] = useState(0);
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [showAddLead, setShowAddLead] = useState(false),
    [leadBusy, setLeadBusy] = useState(false);

  const tours = items.filter((t) => t.id !== "home");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Almaty",
  }).format(new Date());

  async function refresh() {
    setBusy(true);
    try {
      const report = await request("editor/sales?days=" + period, {
        key: token,
      });
      setData(report);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [period]);

  async function updateStatus(code, value) {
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

  async function createManualLead(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLeadBusy(true);
    setError("");
    try {
      await request("inquiry", {
        method: "POST",
        data: {
          tour: String(fd.get("tour")),
          date: String(fd.get("date")),
          guests: Number(fd.get("guests") || 2),
          requestId: crypto.randomUUID(),
          contact: {
            name: String(fd.get("name") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            email: "",
            note: String(fd.get("note") || "").trim(),
          },
        },
      });
      setShowAddLead(false);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLeadBusy(false);
    }
  }

  const totalWaClicks =
    data?.routes?.reduce((sum, r) => sum + (r.clicks || 0), 0) || 0;
  const activeTours = tours
    .map((t) => {
      const r = data?.routes?.find((x) => x.tour === t.id);
      const o = data?.outcomes?.find((x) => x.tour === t.id);
      return {
        ...t,
        views: r?.views || 0,
        clicks: r?.clicks || 0,
        confirmed: o?.confirmed || 0,
        booked: o?.booked || 0,
      };
    })
    .sort(
      (a, b) =>
        b.booked * 10 +
        b.confirmed * 5 +
        b.clicks * 2 +
        b.views -
        (a.booked * 10 + a.confirmed * 5 + a.clicks * 2 + a.views),
    );

  const maxSec = Math.max(
    1,
    ...(data?.sections?.map((s) => s.seconds) || [1]),
  );

  return (
    <div className="crm-container">
      <div className="crm-topbar">
        <div>
          <span className="eyeline">CRM & ВОРОНКА ПРОДАЖ</span>
          <h1>Аналитика визитов и заявки гостей</h1>
        </div>
        <div className="crm-controls">
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            aria-label="Период отчёта"
          >
            <option value={0}>За всё время</option>
            <option value={7}>Последние 7 дней</option>
            <option value={30}>Последние 30 дней</option>
            <option value={90}>Последние 90 дней</option>
          </select>
          <button type="button" className="outline" onClick={refresh} disabled={busy}>
            <RefreshCw size={14} /> {busy ? "Обновляем…" : "Обновить"}
          </button>
          <button
            type="button"
            className="button"
            onClick={() => setShowAddLead((v) => !v)}
          >
            <Plus size={15} /> Записать звонок / заявку
          </button>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      {showAddLead && (
        <form className="quick-lead-form" onSubmit={createManualLead}>
          <strong>Новая заявка (звонок, Instagram или тест воронки)</strong>
          <div className="formrow">
            <label>
              Маршрут
              <select name="tour" required defaultValue={tours[1]?.id || tours[0]?.id}>
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Дата выезда
              <input name="date" type="date" required min={today} defaultValue={today} />
            </label>
          </div>
          <div className="formrow">
            <label>
              Имя гостя
              <input name="name" required placeholder="Например, Данияр" />
            </label>
            <label>
              Телефон гостя
              <input name="phone" type="tel" required placeholder="+7 707 123 45 67" />
            </label>
          </div>
          <div className="formrow">
            <label>
              Число гостей
              <input name="guests" type="number" min="1" max="50" defaultValue="4" required />
            </label>
            <label>
              Пожелание
              <input name="note" placeholder="Ночёвка в юрте, выезд из отеля" />
            </label>
          </div>
          <div>
            <button type="submit" className="button" disabled={leadBusy}>
              {leadBusy ? "Сохраняем…" : "Сохранить в CRM"}
            </button>
          </div>
        </form>
      )}

      {!data ? (
        <div className="crm-card">Загружаем отчёт из базы данных…</div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <span>Визиты на сайт</span>
              <strong>{data.visits}</strong>
            </div>
            <div className="kpi-card">
              <span>Клики в WhatsApp</span>
              <strong>{totalWaClicks}</strong>
            </div>
            <div className="kpi-card">
              <span>Получено обращений</span>
              <strong>{data.totals?.confirmed || 0}</strong>
            </div>
            <div className="kpi-card">
              <span>Подтверждённые брони</span>
              <strong>{data.totals?.booked || 0}</strong>
            </div>
          </div>

          <section className="crm-card">
            <h2>Заявки клиентов ({data.leads?.length || 0})</h2>
            {!data.leads?.length ? (
              <p className="muted">
                Оставьте заявку на сайте или нажмите «+ Записать звонок / заявку»
                выше — карточка клиента сразу появится здесь.
              </p>
            ) : (
              <div className="leads-grid">
                {data.leads.map((l) => {
                  const tourTitle =
                    tours.find((t) => t.id === l.tour)?.title || l.tour;
                  const cleanPhone = l.contact?.phone?.replace(/\D/g, "");
                  return (
                    <article className="lead-card" key={l.code}>
                      <div className="lead-head">
                        <span className="lead-code">#{l.code}</span>
                        <small className="muted">
                          {l.date} · {l.guests} чел.
                        </small>
                      </div>
                      <strong>{tourTitle}</strong>
                      {l.contact && (
                        <div>
                          <p>
                            <strong>{l.contact.name}</strong> ·{" "}
                            <a className="link" href={"tel:" + l.contact.phone}>
                              {l.contact.phone}
                            </a>
                          </p>
                          {l.contact.note && (
                            <p className="muted">{l.contact.note}</p>
                          )}
                          {cleanPhone && (
                            <a
                              className="link"
                              href={"https://wa.me/" + cleanPhone}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Написать клиенту в WhatsApp ↗
                            </a>
                          )}
                        </div>
                      )}
                      <div
                        className="lead-status-pills"
                        role="group"
                        aria-label="Статус заявки"
                      >
                        {["received", "quoted", "booked", "lost"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busy}
                            aria-pressed={l.status === st}
                            onClick={() => updateStatus(l.code, st)}
                          >
                            {STAGE_LABELS[st]}
                          </button>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <div className="crm-split">
            <section className="crm-card">
              <h2>Конверсия по маршрутам</h2>
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Маршрут</th>
                      <th>Открытия</th>
                      <th>WhatsApp</th>
                      <th>Заявки</th>
                      <th>Брони</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTours.slice(0, 14).map((t) => (
                      <tr key={t.id}>
                        <td>{t.title}</td>
                        <td>{t.views}</td>
                        <td>{t.clicks}</td>
                        <td>{t.confirmed}</td>
                        <td>
                          <strong>{t.booked}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="crm-card">
              <h2>Внимание к секциям и источники</h2>
              {data.sections?.length ? (
                data.sections.map((r) => (
                  <div className="bar-row" key={r.section}>
                    <div className="bar-label">
                      <span>{AREA_LABELS[r.section] || r.section}</span>
                      <strong>{r.seconds} сек</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(8, Math.round((r.seconds / maxSec) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="muted">
                  Откройте публичную страницу на 6 секунд — шкалы внимания
                  заполнятся автоматически.
                </p>
              )}

              <h3 style={{ marginTop: 18, fontSize: 15 }}>Источники трафика</h3>
              {data.sources?.length ? (
                data.sources.map((r) => (
                  <p key={r.source} style={{ fontSize: 13.5, marginTop: 6 }}>
                    {r.source}: <strong>{r.n}</strong>
                  </p>
                ))
              ) : (
                <p className="muted">Ожидаем первые переходы.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function StudioCanvasEditor({
  items,
  selectedId,
  onSelect,
  viewport,
  draftMap,
  onDraftChange,
  onSave,
  onPublish,
  onArchive,
  onCreateTour,
  busy,
  statusMsg,
  error,
}) {
  const [layerQuery, setLayerQuery] = useState("");
  const [editLang, setEditLang] = useState("ru");
  const fileInputRef = useRef(null);
  const nodeRefs = useRef({});

  const selectedOriginal =
    items.find((x) => x.id === selectedId) || items[1] || items[0];
  const form = draftMap[selectedOriginal.id] || selectedOriginal;
  const isEdited =
    JSON.stringify(form) !== JSON.stringify(selectedOriginal);

  function selectLayer(id) {
    onSelect(id);
    setTimeout(() => {
      nodeRefs.current[id]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 30);
  }

  function updateField(id, key, value, inEnglish = false) {
    const base = draftMap[id] || items.find((x) => x.id === id);
    if (!base) return;
    if (inEnglish) {
      onDraftChange(id, {
        ...base,
        en: { ...(base.en || {}), [key]: value },
      });
    } else {
      onDraftChange(id, {
        ...base,
        [key]:
          key === "days" || key === "priority" ? Number(value) : value,
      });
    }
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressUploadedImage(file);
      updateField(form.id, "photo", compressed, false);
    } catch {}
    e.target.value = "";
  }

  const homeEntry = draftMap["home"] || items.find((x) => x.id === "home");
  const tourEntries = items
    .filter((x) => x.id !== "home")
    .map((x) => draftMap[x.id] || x);

  const filteredLayers = items.filter((item) => {
    if (!layerQuery.trim()) return true;
    const q = layerQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.places || "").toLowerCase().includes(q)
    );
  });

  const langVal = (obj, key) =>
    editLang === "en" ? obj.en?.[key] ?? "" : obj[key] ?? "";

  return (
    <div className="studio-workspace">
      {/* Left Sidebar: Figma Layers */}
      <aside className="studio-layers" aria-label="Слои страниц и маршрутов">
        <div className="layers-head">
          <div className="layers-title-row">
            <span>
              <Layers size={13} /> Слои ({items.length})
            </span>
            <button
              type="button"
              className="layers-add-btn"
              onClick={onCreateTour}
              disabled={busy}
            >
              <Plus size={13} /> Тур
            </button>
          </div>
          <input
            type="search"
            className="layers-search"
            placeholder="Найти слой или маршрут…"
            value={layerQuery}
            onChange={(e) => setLayerQuery(e.target.value)}
          />
        </div>

        <div className="layers-list">
          {filteredLayers.map((raw) => {
            const cur = draftMap[raw.id] || raw;
            const unsaved = JSON.stringify(cur) !== JSON.stringify(raw);
            return (
              <button
                key={raw.id}
                type="button"
                className={
                  "layer-row" +
                  (raw.id === selectedOriginal.id ? " is-selected" : "")
                }
                onClick={() => selectLayer(raw.id)}
              >
                <img
                  className="layer-thumb"
                  src={photoSrc(cur.photo)}
                  alt=""
                />
                <span className="layer-name">
                  {raw.id === "home" ? "★ Главная обложка" : cur.title}
                </span>
                <span
                  className={
                    !raw.visible
                      ? "dot-hidden"
                      : unsaved || raw.changed
                        ? "dot-draft"
                        : "dot-live"
                  }
                  title={
                    !raw.visible
                      ? "Скрыто"
                      : unsaved || raw.changed
                        ? "Черновик"
                        : "Опубликовано"
                  }
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center Interactive Figma Canvas */}
      <section className="studio-canvas" aria-label="Визуальный холст сайта">
        <div
          className={
            "canvas-artboard " +
            (viewport === "mobile" ? "is-mobile" : "is-desktop")
          }
        >
          <div className="artboard-caption">
            <span>
              Холст · AlmatyTravel.kz ({viewport === "mobile" ? "390px" : "Desktop"})
            </span>
            <span>Кликните любую карточку или текст для правки</span>
          </div>

          {homeEntry && (
            <div
              ref={(el) => {
                nodeRefs.current["home"] = el;
              }}
              className={
                "figma-node canvas-hero-box" +
                (selectedOriginal.id === "home" ? " is-selected" : "")
              }
              onClick={() => onSelect("home")}
            >
              {selectedOriginal.id === "home" && (
                <>
                  <span className="figma-badge">Hero · Главная обложка</span>
                  <span className="figma-handle tl" />
                  <span className="figma-handle tr" />
                  <span className="figma-handle bl" />
                  <span className="figma-handle br" />
                </>
              )}
              <div>
                <span className="eyeline">ГЛАВНЫЙ ЭКРАН</span>
                <input
                  className="inline-edit-input inline-hero-title"
                  aria-label="Заголовок главной"
                  value={langVal(homeEntry, "title")}
                  placeholder="Заголовок главного экрана"
                  onChange={(e) =>
                    updateField("home", "title", e.target.value, editLang === "en")
                  }
                />
                <textarea
                  className="inline-edit-area inline-desc"
                  aria-label="Описание главной"
                  rows={3}
                  value={langVal(homeEntry, "description")}
                  placeholder="Подзаголовок главного экрана"
                  onChange={(e) =>
                    updateField(
                      "home",
                      "description",
                      e.target.value,
                      editLang === "en",
                    )
                  }
                />
              </div>
              <div className="canvas-hero-media">
                <img src={photoSrc(homeEntry.photo)} alt="" />
                <button
                  type="button"
                  className="photo-swap-overlay"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect("home");
                    fileInputRef.current?.click();
                  }}
                >
                  <Upload size={13} /> Сменить фото
                </button>
              </div>
            </div>
          )}

          <div className="canvas-cards-grid">
            {tourEntries.map((tour) => {
              const orig = items.find((x) => x.id === tour.id) || tour;
              const selected = selectedOriginal.id === tour.id;
              return (
                <div
                  key={tour.id}
                  ref={(el) => {
                    nodeRefs.current[tour.id] = el;
                  }}
                  className={
                    "figma-node canvas-card" +
                    (selected ? " is-selected" : "") +
                    (!orig.visible ? " is-hidden-tour" : "")
                  }
                  onClick={() => onSelect(tour.id)}
                >
                  {selected && (
                    <>
                      <span className="figma-badge">
                        Карточка · {tour.days ? `${tour.days} дн.` : "Услуга"}
                      </span>
                      <span className="figma-handle tl" />
                      <span className="figma-handle tr" />
                      <span className="figma-handle bl" />
                      <span className="figma-handle br" />
                    </>
                  )}
                  <div className="canvas-card-photo">
                    <img src={photoSrc(tour.photo)} alt="" loading="lazy" />
                    <button
                      type="button"
                      className="photo-swap-overlay"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(tour.id);
                        fileInputRef.current?.click();
                      }}
                    >
                      <Upload size={12} /> Загрузить фото
                    </button>
                  </div>
                  <div className="canvas-card-body">
                    <input
                      className="inline-edit-input inline-places"
                      value={langVal(tour, "places")}
                      placeholder="Локации маршрута"
                      aria-label={"Локации: " + tour.title}
                      onChange={(e) =>
                        updateField(
                          tour.id,
                          "places",
                          e.target.value,
                          editLang === "en",
                        )
                      }
                    />
                    <input
                      className="inline-edit-input inline-title"
                      value={langVal(tour, "title")}
                      placeholder="Название маршрута"
                      aria-label={"Название: " + tour.title}
                      onChange={(e) =>
                        updateField(
                          tour.id,
                          "title",
                          e.target.value,
                          editLang === "en",
                        )
                      }
                    />
                    <textarea
                      className="inline-edit-area inline-desc"
                      rows={2}
                      value={langVal(tour, "description")}
                      placeholder="Краткое описание"
                      aria-label={"Описание: " + tour.title}
                      onChange={(e) =>
                        updateField(
                          tour.id,
                          "description",
                          e.target.value,
                          editLang === "en",
                        )
                      }
                    />
                    <input
                      className="inline-edit-input inline-price"
                      value={langVal(tour, "rate")}
                      placeholder={priceLabel(tour)}
                      aria-label={"Цена: " + tour.title}
                      onChange={(e) =>
                        updateField(
                          tour.id,
                          "rate",
                          e.target.value,
                          editLang === "en",
                        )
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Sidebar: Figma Property Inspector */}
      <aside className="studio-inspector" aria-label="Инспектор свойств">
        <div className="inspector-head">
          <strong>Свойства элемента</strong>
          <div className="lang-Segment" role="group" aria-label="Язык текста">
            <button
              type="button"
              aria-pressed={editLang === "ru"}
              onClick={() => setEditLang("ru")}
            >
              RU
            </button>
            <button
              type="button"
              aria-pressed={editLang === "en"}
              onClick={() => setEditLang("en")}
            >
              EN
            </button>
          </div>
        </div>

        <div className="inspector-scroll">
          <div className="inspector-section">
            <span className="inspector-label">Фотография обложки</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> Загрузить своё фото с компьютера
            </button>
            <div className="photo-picker-grid">
              {Object.entries(photos).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  className={
                    "photo-swatch" + (form.photo === id ? " is-active" : "")
                  }
                  onClick={() => updateField(form.id, "photo", id, false)}
                >
                  <img src={photoSrc(id)} alt={label} loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="inspector-section">
            <span className="inspector-label">
              Тексты ({editLang === "ru" ? "Русский" : "English"})
            </span>
            <label>
              Заголовок
              <input
                maxLength={140}
                value={langVal(form, "title")}
                onChange={(e) =>
                  updateField(
                    form.id,
                    "title",
                    e.target.value,
                    editLang === "en",
                  )
                }
              />
            </label>
            <label>
              Краткое описание
              <textarea
                maxLength={1600}
                rows={3}
                value={langVal(form, "description")}
                onChange={(e) =>
                  updateField(
                    form.id,
                    "description",
                    e.target.value,
                    editLang === "en",
                  )
                }
              />
            </label>
          </div>

          {form.id !== "home" && (
            <div className="inspector-section">
              <span className="inspector-label">Параметры маршрута</span>
              {editLang === "ru" && (
                <div className="prop-grid-2">
                  <label>
                    Дней (0 — гибко)
                    <input
                      type="number"
                      min="0"
                      max="14"
                      value={form.days ?? 1}
                      onChange={(e) =>
                        updateField(form.id, "days", e.target.value, false)
                      }
                    />
                  </label>
                  <label>
                    Приоритет
                    <input
                      type="number"
                      min="0"
                      max="9999"
                      value={form.priority ?? form.position * 10}
                      onChange={(e) =>
                        updateField(form.id, "priority", e.target.value, false)
                      }
                    />
                  </label>
                </div>
              )}
              <label>
                Точки маршрута
                <input
                  maxLength={180}
                  value={langVal(form, "places")}
                  onChange={(e) =>
                    updateField(
                      form.id,
                      "places",
                      e.target.value,
                      editLang === "en",
                    )
                  }
                />
              </label>
              <label>
                Стоимость (пусто — автопрайс)
                <input
                  maxLength={240}
                  placeholder={priceLabel(form)}
                  value={langVal(form, "rate")}
                  onChange={(e) =>
                    updateField(
                      form.id,
                      "rate",
                      e.target.value,
                      editLang === "en",
                    )
                  }
                />
              </label>
              <label>
                Программа по дням (каждый с новой строки)
                <textarea
                  maxLength={4000}
                  rows={5}
                  value={langVal(form, "program")}
                  onChange={(e) =>
                    updateField(
                      form.id,
                      "program",
                      e.target.value,
                      editLang === "en",
                    )
                  }
                />
              </label>
            </div>
          )}

          {error && <p role="alert">{error}</p>}
          {statusMsg && (
            <p role="status" style={{ color: "#10b981", fontWeight: 600, fontSize: 13 }}>
              <Check size={14} /> {statusMsg}
            </p>
          )}
        </div>

        <div className="inspector-footer">
          <div className="inspector-btn-row">
            <button
              type="button"
              className="outline"
              disabled={busy || !isEdited}
              onClick={() => onSave(form)}
            >
              Сохранить черновик
            </button>
            <button
              type="button"
              className="button"
              disabled={busy || (!isEdited && !selectedOriginal.changed)}
              onClick={() => onPublish(form, isEdited)}
            >
              Опубликовать
            </button>
          </div>
          {form.id !== "home" && selectedOriginal.visible && (
            <button
              type="button"
              className="outline"
              disabled={busy}
              onClick={() => onArchive(selectedOriginal)}
            >
              <HideIcon size={14} /> Скрыть маршрут с сайта
            </button>
          )}
        </div>
      </aside>
    </div>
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
    [draftMap, setDraftMap] = useState({}),
    [selectedId, setSelectedId] = useState("overnight"),
    [viewport, setViewport] = useState("desktop"),
    [statusMsg, setStatusMsg] = useState(""),
    [error, setError] = useState(""),
    [tab, setTab] = useState("studio");

  async function reload(activeToken = token) {
    const fresh = await request("editor/content", { key: activeToken });
    setItems(fresh);
    setDraftMap({});
    return fresh;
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
    setDraftMap({});
    setPassword("");
    setTab("studio");
    try {
      sessionStorage.removeItem("almaty-editor-token");
    } catch {}
  }

  async function saveDraft(form) {
    setBusy(true);
    setError("");
    setStatusMsg("");
    try {
      const orig = items.find((x) => x.id === form.id);
      await request("editor/content/" + form.id, {
        key: token,
        method: "PUT",
        data: { ...form, version: orig.version },
      });
      await reload();
      setStatusMsg("Черновик сохранён");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function publishItem(form, hasUnsavedEdits) {
    setBusy(true);
    setError("");
    setStatusMsg("");
    try {
      let currentItems = items;
      if (hasUnsavedEdits) {
        const orig = currentItems.find((x) => x.id === form.id);
        await request("editor/content/" + form.id, {
          key: token,
          method: "PUT",
          data: { ...form, version: orig.version },
        });
        currentItems = await request("editor/content", { key: token });
      }
      const updatedOrig = currentItems.find((x) => x.id === form.id);
      await request("editor/content/" + form.id + "/publish", {
        key: token,
        method: "POST",
        data: { version: updatedOrig.version },
      });
      await reload();
      setStatusMsg("Опубликовано на сайт!");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function archiveItem(orig) {
    setBusy(true);
    setError("");
    setStatusMsg("");
    try {
      await request("editor/content/" + orig.id + "/archive", {
        key: token,
        method: "POST",
        data: { version: orig.version },
      });
      await reload();
      setStatusMsg("Маршрут скрыт с публичного сайта");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function createNewTour() {
    setBusy(true);
    setError("");
    try {
      const created = await request("editor/create", {
        key: token,
        method: "POST",
        data: {},
      });
      await reload();
      setSelectedId(created.id);
      setStatusMsg("Создан новый маршрут — отредактируйте и опубликуйте");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (!items) {
    return (
      <main className="admin">
        <div className="admin-topbar">
          <Logo />
          <a className="outline" href="/" target="_blank" rel="noreferrer">
            Открыть сайт <ExternalLink size={15} />
          </a>
        </div>
        <section className="signin-card">
          <div className="signin-head">
            <span className="eyeline">
              <Lock size={14} /> Доступ для сотрудников
            </span>
            <h1>Вход в Studio-кабинет</h1>
            <p className="muted">
              Визуальное редактирование сайта, настройка WhatsApp и CRM-аналитика
              заявок.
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

            <button
              type="submit"
              className="button signin-submit"
              disabled={busy}
            >
              {busy ? "Входим…" : "Войти в кабинет"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  const activeOriginal =
    items.find((x) => x.id === selectedId) || items[1] || items[0];
  const activeForm = draftMap[activeOriginal.id] || activeOriginal;
  const activeEdited =
    JSON.stringify(activeForm) !== JSON.stringify(activeOriginal);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (tab === "studio" && activeEdited && !busy) {
          e.preventDefault();
          saveDraft(activeForm);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, activeEdited, activeForm, busy]);

  return (
    <div className="studio-root">
      <header className="studio-topbar">
        <div className="studio-brand-group">
          <Logo />
          <div className="studio-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-pressed={tab === "studio"}
              onClick={() => setTab("studio")}
            >
              <Layers size={14} /> Визуальный холст
            </button>
            <button
              type="button"
              role="tab"
              aria-pressed={tab === "sales"}
              onClick={() => setTab("sales")}
            >
              <BarChart3 size={14} /> Аналитика и заявки
            </button>
            <button
              type="button"
              role="tab"
              aria-pressed={tab === "whatsapp"}
              onClick={() => setTab("whatsapp")}
            >
              <MessageCircle size={14} /> WhatsApp
            </button>
          </div>
        </div>

        {tab === "studio" && (
          <div
            className="studio-viewport-toggle"
            role="group"
            aria-label="Ширина холста"
          >
            <button
              type="button"
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
            >
              <Monitor size={14} /> Десктоп
            </button>
            <button
              type="button"
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
            >
              <Smartphone size={14} /> Телефон
            </button>
          </div>
        )}

        <div className="studio-top-actions">
          {tab === "studio" && (
            <>
              <span className="studio-status-chip">
                <span
                  className={
                    !activeOriginal.visible
                      ? "dot-hidden"
                      : activeEdited || activeOriginal.changed
                        ? "dot-draft"
                        : "dot-live"
                  }
                />
                {statusMsg
                  ? statusMsg
                  : activeEdited
                    ? "Несохранённые правки"
                    : activeOriginal.changed
                      ? "Есть черновик"
                      : "Опубликовано"}
              </span>
              <button
                type="button"
                className="outline studio-top-btn"
                disabled={busy || !activeEdited}
                onClick={() => saveDraft(activeForm)}
                title="Сохранить черновик (Ctrl+S)"
              >
                Сохранить черновик
              </button>
              <button
                type="button"
                className="button studio-top-btn"
                disabled={busy || (!activeEdited && !activeOriginal.changed)}
                onClick={() => publishItem(activeForm, activeEdited)}
              >
                Опубликовать
              </button>
            </>
          )}
          <a className="outline studio-top-btn" href="/" target="_blank" rel="noreferrer">
            Сайт <ExternalLink size={13} />
          </a>
          <button type="button" className="outline studio-top-btn" onClick={signOut}>
            <LogOut size={14} /> Выйти
          </button>
        </div>
      </header>

      {tab === "studio" ? (
        <StudioCanvasEditor
          items={items}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id);
            setStatusMsg("");
            setError("");
          }}
          viewport={viewport}
          draftMap={draftMap}
          onDraftChange={(id, nextObj) => {
            setStatusMsg("");
            setDraftMap((prev) => ({ ...prev, [id]: nextObj }));
          }}
          onSave={saveDraft}
          onPublish={publishItem}
          onArchive={archiveItem}
          onCreateTour={createNewTour}
          busy={busy}
          statusMsg={statusMsg}
          error={error}
        />
      ) : tab === "sales" ? (
        <SalesDashboard token={token} items={items} />
      ) : (
        <div className="crm-container" style={{ maxWidth: 680 }}>
          <div className="crm-card">
            <WhatsAppSettings token={token} />
          </div>
        </div>
      )}
    </div>
  );
}
