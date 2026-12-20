import {
  createCustomerSession,
  hashCustomerPassword,
  isSameOrigin,
} from "../../_shared/auth.js";
import { jsonResponse } from "../../_shared/http.js";

const field = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  if (!env.DB) return jsonResponse({ success: false, error: "Llogaritë nuk janë të konfiguruara." }, 503);
  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);
  }
  if (rawBody.length > 2_048) {
    return jsonResponse({ success: false, error: "Kërkesa është tepër e madhe." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);
  }

  const name = field(body.name, 100);
  const surname = field(body.surname, 100);
  const email = field(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!name || !surname || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ success: false, error: "Plotësoni emrin, mbiemrin dhe një email të vlefshëm." }, 400);
  }
  if (password.length < 10 || password.length > 256) {
    return jsonResponse({ success: false, error: "Fjalëkalimi duhet të ketë të paktën 10 karaktere." }, 400);
  }

  const id = crypto.randomUUID();
  const passwordHash = await hashCustomerPassword(password);
  try {
    await env.DB.prepare(`
      INSERT INTO customer_accounts (id, name, surname, email, passwordHash, createdAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(id, name, surname, email, passwordHash, new Date().toISOString()).run();
    const cookie = await createCustomerSession(env.DB, id);
    const user = { id, name, surname, email, role: "client" };
    return jsonResponse({ authenticated: true, user }, 201, { "Set-Cookie": cookie });
  } catch (error) {
    if (String(error).includes("UNIQUE constraint failed")) {
      return jsonResponse({ success: false, error: "Ky email është i regjistruar tashmë. Kyçuni në llogarinë tuaj." }, 409);
    }
    console.error("Could not register customer", error);
    try {
      await env.DB.prepare("DELETE FROM customer_accounts WHERE id = ?").bind(id).run();
    } catch (cleanupError) {
      console.error("Could not clean up incomplete customer registration", cleanupError);
    }
    return jsonResponse({ success: false, error: "Llogaria nuk mund të krijohej." }, 500);
  }
}
