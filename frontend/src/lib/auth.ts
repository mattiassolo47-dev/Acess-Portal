import type { AuthUser, Role } from "@/lib/types";

type AccessTokenPayload = {
  sub: string;
  email: string;
  role: Role;
  exp: number;
  iat: number;
  type: "access";
};

type RefreshHandler = () => Promise<string | null>;

const roleOrder: Record<Role, number> = {
  read_only: 0,
  read_write: 1,
  admin: 2
};

let accessToken: string | null = null;
let refreshHandler: RefreshHandler | null = null;

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");

  if (typeof window === "undefined") {
    return Buffer.from(padded, "base64").toString("utf-8");
  }

  return window.atob(padded);
}

export function decodeAccessToken(token: string): AccessTokenPayload {
  const [, payload] = token.split(".");
  if (!payload) {
    throw new Error("Invalid token");
  }

  return JSON.parse(decodeBase64Url(payload)) as AccessTokenPayload;
}

export function getAuthUser(token: string): AuthUser {
  const payload = decodeAccessToken(token);
  return {
    id: payload.sub,
    email: payload.email,
    role: payload.role
  };
}

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
}

export function setRefreshHandler(handler: RefreshHandler | null) {
  refreshHandler = handler;
}

export async function refreshAccessToken() {
  if (!refreshHandler) {
    return null;
  }

  return refreshHandler();
}

export function getRefreshDelay(token: string) {
  const payload = decodeAccessToken(token);
  const refreshAt = payload.exp * 1000 - 60_000;
  return Math.max(refreshAt - Date.now(), 5_000);
}

export function hasRequiredRole(role: Role, minimumRole: Role) {
  return roleOrder[role] >= roleOrder[minimumRole];
}
