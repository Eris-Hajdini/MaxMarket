import { isSameOrigin } from "../_shared/auth.js";
import { jsonResponse, requireAdmin } from "../_shared/http.js";

export async function onRequestGet(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const url = new URL(context.request.url);
    const key = url.searchParams.get('key') || 'hero';

    const row = await db.prepare('SELECT * FROM site_settings WHERE key = ?').bind(key).first();
    if (!row) {
      return jsonResponse({ success: true, data: null });
    }

    const value = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    return jsonResponse({ success: true, key: row.key, data: value });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPost(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: 'Kërkesa nuk lejohet.' }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);
  if (Number(context.request.headers.get("content-length") || 0) > 128_000) {
    return jsonResponse({ success: false, error: 'Kërkesa është tepër e madhe.' }, 413);
  }

  try {
    const body = await context.request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ success: false, error: 'Cilësimet nuk janë të vlefshme.' }, 400);
    }
    const key = body.key || 'hero';
    if (typeof key !== 'string' || key.length > 100) {
      return jsonResponse({ success: false, error: 'Çelësi i cilësimit nuk është i vlefshëm.' }, 400);
    }
    let valueData = body.value !== undefined ? body.value : body;
    if (valueData && typeof valueData === 'object' && !Array.isArray(valueData) && valueData.heroImage === undefined) {
      const existing = await db.prepare('SELECT value FROM site_settings WHERE key = ?').bind(key).first();
      if (existing?.value) {
        const previousValue = typeof existing.value === 'string' ? JSON.parse(existing.value) : existing.value;
        valueData = { ...previousValue, ...valueData };
      }
    }
    const value = JSON.stringify(valueData);
    if (value.length > 120_000) {
      return jsonResponse({ success: false, error: 'Cilësimet janë tepër të mëdha.' }, 413);
    }

    await db.prepare(`
      INSERT INTO site_settings (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value
    `).bind(key, value).run();

    return jsonResponse({ success: true, key, data: JSON.parse(value) });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
