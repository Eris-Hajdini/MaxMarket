import { getCustomerSession, isAdmin, isSameOrigin } from "../_shared/auth.js";
import { jsonResponse, requireAdmin } from "../_shared/http.js";

const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

function normalizeProduct(input, allowExistingImage = false) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const id = typeof input.id === "string" || typeof input.id === "number"
    ? String(input.id).trim().slice(0, 100)
    : "";
  const price = Number(input.price);
  const oldPrice = input.oldPrice == null || input.oldPrice === "" ? null : Number(input.oldPrice);
  const stock = Number(input.stock);
  const image = typeof input.image === "string" ? input.image.trim() : "";
  if (
    !id ||
    !text(input.name, 160) ||
    !text(input.category, 100) ||
    !Number.isFinite(price) || price <= 0 ||
    (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice <= price)) ||
    !Number.isInteger(stock) || stock < 0 ||
    (image.length > 90_000 && !allowExistingImage) ||
    (image && !/^https?:\/\//i.test(image) && !/^data:image\/(?:jpeg|png|webp);base64,/i.test(image) && !allowExistingImage)
  ) return null;

  return {
    id,
    sku: text(input.sku, 80),
    name: text(input.name, 160),
    price,
    oldPrice,
    discountBadge: text(input.discountBadge, 40) || null,
    category: text(input.category, 100),
    stock,
    image,
    description: text(input.description, 2_000),
    badge: text(input.badge, 80) || null,
    rating: Number.isFinite(Number(input.rating)) ? Number(input.rating) : 5,
    reviews: Number.isInteger(Number(input.reviews)) ? Number(input.reviews) : 0,
  };
}

export async function onRequestGet(context) {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ error: 'Database binding DB not found' }, 500);
  }

  try {
    const { results } = await db.prepare('SELECT * FROM products ORDER BY id ASC').all();
    const canSeeDiscounts = await isAdmin(context.request, context.env) ||
      Boolean(await getCustomerSession(context.request, context.env));
    const products = results.map(row => ({
      ...row,
      price: canSeeDiscounts || Number(row.oldPrice) <= Number(row.price)
        ? Number(row.price || 0)
        : Number(row.oldPrice),
      oldPrice: canSeeDiscounts && row.oldPrice != null ? Number(row.oldPrice) : null,
      discountBadge: canSeeDiscounts ? row.discountBadge || null : null,
      badge: !canSeeDiscounts && Number(row.oldPrice) > Number(row.price)
        ? null
        : row.badge,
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
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: 'Kërkesa nuk lejohet.' }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);
  if (Number(context.request.headers.get("content-length") || 0) > 128_000) {
    return jsonResponse({ success: false, error: 'Kërkesa është tepër e madhe.' }, 413);
  }

  try {
    const p = await context.request.json();
    if (!p || typeof p !== "object" || Array.isArray(p)) {
      return jsonResponse({ success: false, error: 'Të dhënat e produktit nuk janë të vlefshme.' }, 400);
    }
    const product = normalizeProduct({
      ...p,
      id: p.id || crypto.randomUUID(),
      sku: p.sku || `MZ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    });
    if (!product) return jsonResponse({ success: false, error: 'Të dhënat e produktit nuk janë të vlefshme.' }, 400);

    await db.prepare(`
      INSERT INTO products (id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(product.id, product.sku, product.name, product.price, product.oldPrice, product.discountBadge, product.category, product.stock, product.image, product.description, product.badge, product.rating, product.reviews).run();

    return jsonResponse({ success: true, product }, 201);
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPut(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: 'Kërkesa nuk lejohet.' }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);
  if (Number(context.request.headers.get("content-length") || 0) > 128_000) {
    return jsonResponse({ success: false, error: 'Kërkesa është tepër e madhe.' }, 413);
  }

  try {
    const p = await context.request.json();
    if (!p || typeof p !== "object" || Array.isArray(p)) {
      return jsonResponse({ success: false, error: 'Të dhënat e produktit nuk janë të vlefshme.' }, 400);
    }
    if (!p.id) return jsonResponse({ error: 'Missing product id' }, 400);
    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').bind(String(p.id)).first();
    if (!existing) return jsonResponse({ success: false, error: 'Produkti nuk u gjet.' }, 404);
    const imageUnchanged = p.image === undefined || p.image === existing.image;
    const product = normalizeProduct({ ...existing, ...p, image: p.image ?? existing.image }, imageUnchanged);
    if (!product) return jsonResponse({ success: false, error: 'Të dhënat e produktit nuk janë të vlefshme.' }, 400);

    const result = await db.prepare(`
      UPDATE products SET
        name = ?, price = ?, oldPrice = ?, discountBadge = ?,
        category = ?, stock = ?, image = ?, description = ?,
        badge = ?, rating = ?, reviews = ?
      WHERE id = ?
    `).bind(product.name, product.price, product.oldPrice, product.discountBadge, product.category, product.stock, product.image, product.description, product.badge, product.rating, product.reviews, product.id).run();
    if (!result.meta?.changes) return jsonResponse({ success: false, error: 'Produkti nuk u gjet.' }, 404);

    return jsonResponse({ success: true, product });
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

    const result = await db.prepare('DELETE FROM products WHERE id = ?').bind(String(id)).run();
    if (!result.meta?.changes) return jsonResponse({ success: false, error: 'Produkti nuk u gjet.' }, 404);
    return jsonResponse({ success: true, id });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
