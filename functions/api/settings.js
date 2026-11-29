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
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const body = await context.request.json();
    const key = body.key || 'hero';
    const value = JSON.stringify(body.value !== undefined ? body.value : body);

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
