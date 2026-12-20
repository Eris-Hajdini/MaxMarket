import { isSameOrigin } from "../_shared/auth.js";
import { jsonResponse, requireAdmin } from "../_shared/http.js";

export async function onRequestGet(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const { results } = await db.prepare('SELECT * FROM categories ORDER BY id ASC').all();
    const categories = results.map(row => ({
      ...row,
      count: Number(row.count != null ? row.count : 0),
      itemCount: Number(row.count != null ? row.count : 0)
    }));
    return jsonResponse({ success: true, data: categories });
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
    const cat = await context.request.json();
    if (!cat || typeof cat !== 'object' || Array.isArray(cat)) {
      return jsonResponse({ success: false, error: 'Të dhënat e kategorisë nuk janë të vlefshme.' }, 400);
    }
    if (typeof cat.name !== 'string' || !cat.name.trim() || cat.name.length > 100
      || (cat.image != null && (typeof cat.image !== 'string' || cat.image.length > 90_000))) {
      return jsonResponse({ success: false, error: 'Emri i kategorisë është i pavlefshëm.' }, 400);
    }
    const id = cat.id ? String(cat.id) : (cat.name ? cat.name.toLowerCase().replace(/\s+/g, '-') : String(Date.now()));
    const name = cat.name || '';
    const icon = cat.icon || 'Sparkles';
    const image = cat.image == null ? null : cat.image;
    const badge = cat.badge || null;
    const count = Number(cat.count != null ? cat.count : (cat.itemCount || 0));

    await db.prepare(`
      INSERT INTO categories (id, name, icon, image, badge, count)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        icon = excluded.icon,
        image = COALESCE(excluded.image, categories.image),
        badge = excluded.badge,
        count = excluded.count
    `).bind(id, name, icon, image, badge, count).run();

    const saved = await db.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
    return jsonResponse({
      success: true,
      category: {
        ...saved,
        count: Number(saved.count || 0),
        itemCount: Number(saved.count || 0),
      }
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestDelete(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: 'Kërkesa nuk lejohet.' }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const url = new URL(context.request.url);
    let id = url.searchParams.get('id');
    if (!id) {
      const body = await context.request.json().catch(() => ({}));
      id = body.id;
    }
    if (!id) return jsonResponse({ error: 'Missing id parameter' }, 400);

    const result = await db.prepare('DELETE FROM categories WHERE id = ?').bind(String(id)).run();
    if (!result.meta?.changes) return jsonResponse({ success: false, error: 'Kategoria nuk u gjet.' }, 404);
    return jsonResponse({ success: true, id });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
