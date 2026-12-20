import {
  createCustomerSession,
  deleteCustomerSession,
  getCustomerSession,
  isSameOrigin,
  verifyCustomerPassword,
} from "../../_shared/auth.js";
import { jsonResponse } from "../../_shared/http.js";

const field = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

async function readBody(request) {
  const rawBody = await request.text();
  if (rawBody.length > 2_048) return "too-large";
  try {
    const body = JSON.parse(rawBody);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  try {
    const user = await getCustomerSession(request, env);
    return jsonResponse({ authenticated: Boolean(user), user });
  } catch (error) {
    console.error("Could not restore customer session", error);
    return jsonResponse({ success: false, error: "Sesioni nuk mund të verifikohej." }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  if (!env.DB) return jsonResponse({ success: false, error: "Llogaritë nuk janë të konfiguruara." }, 503);
  const body = await readBody(request);
  if (body === "too-large") return jsonResponse({ success: false, error: "Kërkesa është tepër e madhe." }, 413);
  if (!body) return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);

  const email = field(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length > 256) {
    return jsonResponse({ success: false, error: "Email-i ose fjalëkalimi nuk është i vlefshëm." }, 400);
  }

  try {
    const row = await env.DB.prepare(`
      SELECT id, name, surname, email, passwordHash
      FROM customer_accounts
      WHERE email = ? COLLATE NOCASE
    `).bind(email).first();
    if (!row || !(await verifyCustomerPassword(password, row.passwordHash))) {
      return jsonResponse({ success: false, error: "Email-i ose fjalëkalimi është i pasaktë." }, 401);
    }
    const user = {
      id: String(row.id),
      name: String(row.name),
      surname: String(row.surname),
      email: String(row.email),
      role: "client",
    };
    const cookie = await createCustomerSession(env.DB, user.id);
    return jsonResponse({ authenticated: true, user }, 200, { "Set-Cookie": cookie });
  } catch (error) {
    console.error("Could not create customer session", error);
    return jsonResponse({ success: false, error: "Hyrja nuk mund të përfundonte." }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!isSameOrigin(request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  try {
    const cookie = await deleteCustomerSession(request, env);
    return jsonResponse({ authenticated: false }, 200, { "Set-Cookie": cookie });
  } catch (error) {
    console.error("Could not close customer session", error);
    return jsonResponse({ success: false, error: "Sesioni nuk mund të mbyllej." }, 500);
  }
}
