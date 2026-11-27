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
  if (!response.ok) throw new Error(result.error || "Ошибка запроса");
  return result;
}
