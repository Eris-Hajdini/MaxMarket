const cookieName = "__Host-maxmarket_admin";
const sessionLifetime = 8 * 60 * 60;
const customerCookieName = "__Host-maxmarket_customer";
const customerSessionLifetime = 30 * 24 * 60 * 60;
// Cloudflare Workers' WebCrypto rejects PBKDF2 counts above 100,000.
const passwordIterations = 100_000;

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

function readCookie(request, name = cookieName) {
  return request.headers.get("cookie")
    ?.split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(`${name}=`))
    ?.slice(name.length + 1) || "";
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

function decodeBase64Url(value) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

async function derivePasswordHash(password, salt, iterations = passwordIterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  ));
}

export async function hashCustomerPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePasswordHash(password, salt);
  return `${passwordIterations}:${base64Url(salt)}:${base64Url(hash)}`;
}

export async function verifyCustomerPassword(password, storedHash) {
  if (typeof storedHash !== "string") return false;
  const [iterationsValue, saltValue, hashValue, ...rest] = storedHash.split(":");
  const iterations = Number(iterationsValue);
  if (rest.length || iterations !== passwordIterations || !saltValue || !hashValue) return false;
  try {
    const hash = await derivePasswordHash(password, decodeBase64Url(saltValue), iterations);
    return safeEqual(base64Url(hash), hashValue);
  } catch {
    return false;
  }
}

async function hashSessionToken(token) {
  return base64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
}

export function clearCustomerCookie() {
  return `${customerCookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function createCustomerSession(db, customerId) {
  const token = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + customerSessionLifetime;
  await db.prepare("DELETE FROM customer_sessions WHERE expiresAt <= ?").bind(now).run();
  const sessionHash = await hashSessionToken(token);
  await db.prepare(`
    INSERT INTO customer_sessions (sessionHash, customerId, expiresAt, createdAt)
    VALUES (?, ?, ?, ?)
  `).bind(sessionHash, customerId, expiresAt, new Date().toISOString()).run();
  return `${customerCookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${customerSessionLifetime}`;
}

export async function getCustomerSession(request, env) {
  const token = readCookie(request, customerCookieName);
  if (!token || !env.DB) return null;
  const sessionHash = await hashSessionToken(token);
  const row = await env.DB.prepare(`
    SELECT account.id, account.name, account.surname, account.email
    FROM customer_sessions AS session
    JOIN customer_accounts AS account ON account.id = session.customerId
    WHERE session.sessionHash = ? AND session.expiresAt > ?
  `).bind(sessionHash, Math.floor(Date.now() / 1000)).first();
  if (!row) return null;
  return {
    id: String(row.id),
    name: String(row.name),
    surname: String(row.surname),
    email: String(row.email),
    role: "client",
  };
}

export async function deleteCustomerSession(request, env) {
  const token = readCookie(request, customerCookieName);
  if (token && env.DB) {
    const sessionHash = await hashSessionToken(token);
    await env.DB.prepare("DELETE FROM customer_sessions WHERE sessionHash = ?").bind(sessionHash).run();
  }
  return clearCustomerCookie();
}
