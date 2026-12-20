import {
  clearAdminCookie,
  createAdminCookie,
  isAdmin,
  isSameOrigin,
  matchesAdminPassword,
} from "../../_shared/auth.js";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export async function onRequestGet({ request, env }) {
  return json({ authenticated: await isAdmin(request, env) });
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Kërkesa nuk lejohet." }, 403);
  if (Number(request.headers.get("content-length") || 0) > 2_048) {
    return json({ error: "Kërkesa është tepër e madhe." }, 413);
  }
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) {
    return json({ error: "Hyrja e administratorit nuk është konfiguruar." }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Të dhëna të pavlefshme." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Të dhëna të pavlefshme." }, 400);
  }
  if (typeof body.username !== "string" || body.username.trim().toLowerCase() !== "admin" ||
      typeof body.password !== "string" || body.password.length > 256) {
    return json({ error: "Emri i përdoruesit ose fjalëkalimi është i pasaktë." }, 401);
  }
  if (!matchesAdminPassword(body.password, env.ADMIN_PASSWORD)) {
    return json({ error: "Emri i përdoruesit ose fjalëkalimi është i pasaktë." }, 401);
  }
  return json(
    { authenticated: true, user: { name: "Administrator", email: "Admin", role: "admin" } },
    200,
    { "Set-Cookie": await createAdminCookie(env.ADMIN_SESSION_SECRET) }
  );
}

export async function onRequestDelete({ request }) {
  if (!isSameOrigin(request)) return json({ error: "Kërkesa nuk lejohet." }, 403);
  return json({ authenticated: false }, 200, { "Set-Cookie": clearAdminCookie() });
}
