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
  if (!db) {
    return jsonResponse({ error: 'Database binding DB not found' }, 500);
  }

  try {
    const { results } = await db.prepare('SELECT * FROM products ORDER BY id ASC').all();
    const products = results.map(row => ({
      ...row,
      price: Number(row.price || 0),
      oldPrice: row.oldPrice != null ? Number(row.oldPrice) : null,
      rating: Number(row.rating || 5.0),
      reviews: Number(row.reviews || 0),
      stock: Number(row.stock != null ? row.stock : 10)
    }));

    return jsonResponse({ success: true, data: products });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPost(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const p = await context.request.json();
    const id = String(p.id || Date.now());
    const sku = p.sku || `MZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const name = p.name || 'Produkt i Ri';
    const price = Number(p.price || 0);
    const oldPrice = p.oldPrice != null ? Number(p.oldPrice) : null;
    const discountBadge = p.discountBadge || null;
    const category = p.category || 'Të Tjera';
    const stock = Number(p.stock != null ? p.stock : 50);
    const image = p.image || '';
    const description = p.description || '';
    const badge = p.badge || null;
    const rating = Number(p.rating || 5.0);
    const reviews = Number(p.reviews || 1);

    await db.prepare(`
      INSERT INTO products (id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        sku = excluded.sku,
        name = excluded.name,
        price = excluded.price,
        oldPrice = excluded.oldPrice,
        discountBadge = excluded.discountBadge,
        category = excluded.category,
        stock = excluded.stock,
        image = excluded.image,
        description = excluded.description,
        badge = excluded.badge,
        rating = excluded.rating,
        reviews = excluded.reviews
    `).bind(id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews).run();

    return jsonResponse({
      success: true,
      product: { id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews }
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPut(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const p = await context.request.json();
    if (!p.id) return jsonResponse({ error: 'Missing product id' }, 400);

    const id = String(p.id);
    const name = p.name;
    const price = Number(p.price || 0);
    const oldPrice = p.oldPrice != null ? Number(p.oldPrice) : null;
    const discountBadge = p.discountBadge !== undefined ? p.discountBadge : null;
    const category = p.category;
    const stock = Number(p.stock != null ? p.stock : 0);
    const image = p.image || '';
    const description = p.description || '';
    const badge = p.badge !== undefined ? p.badge : null;
    const rating = Number(p.rating || 5.0);
    const reviews = Number(p.reviews || 1);

    await db.prepare(`
      UPDATE products SET
        name = ?, price = ?, oldPrice = ?, discountBadge = ?,
        category = ?, stock = ?, image = ?, description = ?,
        badge = ?, rating = ?, reviews = ?
      WHERE id = ?
    `).bind(name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews, id).run();

    return jsonResponse({ success: true, product: p });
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

    await db.prepare('DELETE FROM products WHERE id = ?').bind(String(id)).run();
    return jsonResponse({ success: true, id });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
