export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let refreshTask: Promise<boolean> | null = null;

async function refreshSession() {
  refreshTask ??= fetch("/api/v1/auth/refresh", {
    method: "POST",
    credentials: "include",
    headers: { "X-Lakshmi-Request": "1" },
  })
    .then((response) => response.ok)
    .finally(() => {
      refreshTask = null;
    });
  return refreshTask;
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("X-Lakshmi-Request", "1");
  const response = await fetch(`/api/v1${path}`, { ...init, headers, credentials: "include" });
  if (response.status === 401 && retry && !path.startsWith("/auth/")) {
    if (await refreshSession()) return api<T>(path, init, false);
  }
  if (response.status === 204) return undefined as T;
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    if (!response.ok) throw new ApiError("Request failed", response.status);
    return response as unknown as T;
  }
  const data = await response.json();
  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(", ") : data?.message || "Request failed";
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${process.env.API_INTERNAL_URL || "http://127.0.0.1:4000"}/api/v1${path}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
