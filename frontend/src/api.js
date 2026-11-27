import { t } from "./locale.js";
export async function request(url, { key, method = "GET", data } = {}) {
  const headers = {};
  if (key) headers.Authorization = "Bearer " + key;
  if (data) headers["Content-Type"] = "application/json";
  const response = await fetch("/api/" + url, {
    method,
    headers,
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    const english = response.status === 400 && url === "inquiry"
      ? "Check your travel date, tour, group size and contact details."
      : "The request could not be completed. Please try again.";
    throw new Error(t(result.error || "Ошибка запроса", english));
  }
  return result;
}
