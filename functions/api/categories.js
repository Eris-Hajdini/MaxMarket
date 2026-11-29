function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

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
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const cat = await context.request.json();
    const id = cat.id ? String(cat.id) : (cat.name ? cat.name.toLowerCase().replace(/\s+/g, '-') : String(Date.now()));
    const name = cat.name || '';
    const icon = cat.icon || 'Sparkles';
    const image = cat.image || '';
    const badge = cat.badge || null;
    const count = Number(cat.count != null ? cat.count : (cat.itemCount || 0));

    await db.prepare(`
      INSERT INTO categories (id, name, icon, image, badge, count)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        icon = excluded.icon,
        image = excluded.image,
        badge = excluded.badge,
        count = excluded.count
    `).bind(id, name, icon, image, badge, count).run();

    return jsonResponse({
      success: true,
      category: { id, name, icon, image, badge, count, itemCount: count }
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestDelete(context) {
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

    await db.prepare('DELETE FROM categories WHERE id = ?').bind(String(id)).run();
    return jsonResponse({ success: true, id });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
