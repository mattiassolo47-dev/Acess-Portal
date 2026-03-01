import { clearAccessToken, getAccessToken, refreshAccessToken } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class APIError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "APIError";
    this.status = status;
  }
}

type RequestOptions = RequestInit & {
  retryOn401?: boolean;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { retryOn401 = true, headers, ...rest } = options;
  const nextHeaders = new Headers(headers);
  const token = getAccessToken();

  if (token) {
    nextHeaders.set("Authorization", `Bearer ${token}`);
  }

  if (rest.body && !nextHeaders.has("Content-Type")) {
    nextHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: nextHeaders,
    credentials: "include"
  });

  if (response.status === 401 && retryOn401 && path !== "/api/auth/refresh") {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      return apiRequest<T>(path, { ...options, retryOn401: false });
    }

    clearAccessToken();
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof payload === "string"
        ? payload
        : payload?.detail ?? "Request failed";
    throw new APIError(response.status, detail);
  }

  return payload as T;
}
