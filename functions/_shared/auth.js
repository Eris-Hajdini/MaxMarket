const cookieName = "__Host-maxmarket_admin";
const sessionLifetime = 8 * 60 * 60;

function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function safeEqual(left, right) {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    mismatch |= (a[i] || 0) ^ (b[i] || 0);
  }
  return mismatch === 0;
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return base64Url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

function readCookie(request) {
  return request.headers.get("cookie")
    ?.split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1) || "";
}

export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function clearAdminCookie() {
  return `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export async function createAdminCookie(secret) {
  const expires = String(Math.floor(Date.now() / 1000) + sessionLifetime);
  return `${cookieName}=${expires}.${await sign(expires, secret)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${sessionLifetime}`;
}

export async function isAdmin(request, env) {
  if (!env.ADMIN_SESSION_SECRET) return false;
  const [expires, signature, ...rest] = readCookie(request).split(".");
  if (rest.length || !/^\d+$/.test(expires || "") || Number(expires) <= Date.now() / 1000) return false;
  return safeEqual(signature || "", await sign(expires, env.ADMIN_SESSION_SECRET));
}

export function matchesAdminPassword(candidate, expected) {
  return typeof candidate === "string" && typeof expected === "string" && safeEqual(candidate, expected);
}
