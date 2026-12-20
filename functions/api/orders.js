import { getCustomerSession, isAdmin, isSameOrigin } from "../_shared/auth.js";
import { jsonResponse, requireAdmin } from "../_shared/http.js";

const field = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const orderId = field(url.searchParams.get("id"), 100);
  const phone = field(url.searchParams.get("phone"), 32);
  if (orderId || phone) {
    if (!orderId || !phone) return jsonResponse({ success: false, error: "Vendosni numrin e porosisë dhe telefonin." }, 400);
    const db = context.env.DB;
    if (!db) return jsonResponse({ error: "Database binding DB not found" }, 503);
    try {
      const row = await db.prepare("SELECT orderId, status, createdAt, items, total, transportCompany FROM orders WHERE orderId = ? AND phone = ?")
        .bind(orderId, phone).first();
      if (!row) return jsonResponse({ success: false, error: "Porosia nuk u gjet. Kontrolloni të dhënat." }, 404);
      return jsonResponse({
        success: true,
        order: {
          ...row,
          items: typeof row.items === "string" ? JSON.parse(row.items || "[]") : (row.items || []),
          total: Number(row.total || 0),
        },
      });
    } catch (error) {
      console.error("Could not track order", error);
      return jsonResponse({ success: false, error: "Porosia nuk mund të kërkohej." }, 500);
    }
  }

  const db = context.env.DB;
  if (!db) return jsonResponse({ error: "Database binding DB not found" }, 500);

  try {
    const adminAuthenticated = await isAdmin(context.request, context.env);
    const customer = adminAuthenticated ? null : await getCustomerSession(context.request, context.env);
    if (!adminAuthenticated && !customer) {
      const denied = await requireAdmin(context.request, context.env);
      if (denied) return denied;
    }
    const query = customer
      ? db.prepare("SELECT * FROM orders WHERE customerId = ? ORDER BY createdAt DESC LIMIT 1000").bind(customer.id)
      : db.prepare("SELECT * FROM orders ORDER BY createdAt DESC LIMIT 1000");
    const { results } = await query.all();
    const orders = results.map(row => ({
      ...row,
      items: typeof row.items === "string" ? JSON.parse(row.items || "[]") : (row.items || []),
      total: Number(row.total || 0),
      paymentMethod: "cod",
    }));
    return jsonResponse({ success: true, data: orders });
  } catch (error) {
    console.error("Could not load admin orders", error);
    return jsonResponse({ success: false, error: "Porositë nuk mund të ngarkoheshin." }, 500);
  }
}

export async function onRequestPost(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: "Database binding DB not found" }, 503);
  const contentLength = Number(context.request.headers.get("content-length") || 0);
  if (contentLength > 32_000) return jsonResponse({ success: false, error: "Porosia është tepër e madhe." }, 413);

  let input;
  try {
    input = await context.request.json();
  } catch {
    return jsonResponse({ success: false, error: "Të dhënat e porosisë nuk janë të vlefshme." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return jsonResponse({ success: false, error: "Të dhënat e porosisë nuk janë të vlefshme." }, 400);
  }

  const order = {
    name: field(input.name, 100),
    surname: field(input.surname, 100),
    email: field(input.email, 254).toLowerCase(),
    phone: field(input.phone, 32),
    address: field(input.address, 200),
    city: field(input.city, 80),
  };
  if (Object.values(order).some(value => !value) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
    return jsonResponse({ success: false, error: "Plotësoni të dhënat e sakta të kontaktit dhe dërgesës." }, 400);
  }
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 30) {
    return jsonResponse({ success: false, error: "Shporta është bosh ose ka shumë artikuj." }, 400);
  }

  const quantities = new Map();
  for (const item of input.items) {
    const id = String(item?.id ?? "");
    const quantity = Number(item?.quantity);
    if (!/^[\w-]{1,100}$/.test(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return jsonResponse({ success: false, error: "Sasia e një produkti nuk është e vlefshme." }, 400);
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }
  if (quantities.size > 30 || [...quantities.values()].some(quantity => quantity > 50)) {
    return jsonResponse({ success: false, error: "Kufiri i sasisë në shportë u tejkalua." }, 400);
  }

  let customer;
  let canSeeDiscounts;
  try {
    const adminAuthenticated = await isAdmin(context.request, context.env);
    customer = adminAuthenticated ? null : await getCustomerSession(context.request, context.env);
    canSeeDiscounts = adminAuthenticated || Boolean(customer);
  } catch (error) {
    console.error("Could not verify customer pricing session", error);
    return jsonResponse({ success: false, error: "Çmimet nuk mund të verifikoheshin. Provoni përsëri." }, 500);
  }

  const products = await Promise.all([...quantities.keys()].map(id =>
    db.prepare("SELECT id, name, price, oldPrice, image, stock FROM products WHERE id = ?").bind(id).first()
  ));
  if (products.some(product => !product)) {
    return jsonResponse({ success: false, error: "Një produkt në shportë nuk është më i disponueshëm." }, 409);
  }
  for (const product of products) {
    const quantity = quantities.get(String(product.id));
    if (Number(product.stock) < quantity) {
      return jsonResponse({ success: false, error: `${product.name}: në stok kanë mbetur ${product.stock}.` }, 409);
    }
    if (!Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
      return jsonResponse({ success: false, error: `${product.name} ka çmim të pavlefshëm.` }, 409);
    }
  }

  const items = products.map(product => ({
    id: String(product.id),
    name: String(product.name),
    image: String(product.image || ""),
    price: Number(canSeeDiscounts || Number(product.oldPrice) <= Number(product.price)
      ? product.price
      : product.oldPrice),
    quantity: quantities.get(String(product.id)),
  }));
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  const shipping = subtotal >= 30 ? 0 : 2.5;
  const total = Math.round((subtotal + shipping) * 100) / 100;
  const orderId = `MAX-${crypto.randomUUID().replaceAll("-", "").toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const newOrder = {
    orderId,
    ...order,
    customerId: customer?.id || null,
    items,
    total,
    status: "pending",
    transportCompany: "",
    paymentMethod: "cod",
    createdAt,
  };

  try {
    await db.prepare(`
      INSERT INTO orders (orderId, name, surname, email, phone, address, city, items, total, status, transportCompany, paymentMethod, createdAt, customerId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', 'cod', ?, ?)
    `).bind(
      orderId, order.name, order.surname, order.email, order.phone, order.address,
      order.city, JSON.stringify(items), total, createdAt, customer?.id || null
    ).run();
    let stock = {};
    try {
      const ids = [...quantities.keys()];
      const placeholders = ids.map(() => "?").join(",");
      const { results } = await db.prepare(`SELECT id, stock FROM products WHERE id IN (${placeholders})`).bind(...ids).all();
      stock = Object.fromEntries(results.map(product => [String(product.id), Number(product.stock)]));
    } catch (error) {
      console.warn("Order saved; current stock could not be returned", error);
    }
    return jsonResponse({ success: true, order: newOrder, stock }, 201);
  } catch (error) {
    if (String(error).includes("Insufficient stock or unavailable product")) {
      return jsonResponse({ success: false, error: "Stoku ndryshoi gjatë porosisë. Rifreskoni shportën." }, 409);
    }
    console.error("Could not create order", error);
    return jsonResponse({ success: false, error: "Porosia nuk mund të ruhej. Provoni përsëri." }, 500);
  }
}

export async function onRequestPut(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: "Database binding DB not found" }, 503);
  if (Number(context.request.headers.get("content-length") || 0) > 8_000) {
    return jsonResponse({ success: false, error: "Kërkesa është tepër e madhe." }, 413);
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ success: false, error: "Të dhëna të pavlefshme." }, 400);
  }
  const orderId = field(body.orderId || body.id, 100);
  const allowedStatuses = ["pending", "on_the_way", "completed"];
  if (!orderId || (body.status !== undefined && !allowedStatuses.includes(body.status))) {
    return jsonResponse({ success: false, error: "Statusi ose numri i porosisë nuk është i vlefshëm." }, 400);
  }
  const transportCompany = body.transportCompany === undefined
    ? undefined
    : field(body.transportCompany, 80);
  if (body.transportCompany !== undefined && !["", "Posta", "Mikmik", "Posta e shpejtë", "PostaCheetah"].includes(transportCompany)) {
    return jsonResponse({ success: false, error: "Kompania e transportit nuk është e vlefshme." }, 400);
  }

  try {
    const result = await db.prepare(`
      UPDATE orders
      SET status = COALESCE(?, status), transportCompany = COALESCE(?, transportCompany)
      WHERE orderId = ?
    `).bind(body.status ?? null, transportCompany ?? null, orderId).run();
    if (!result.meta?.changes) return jsonResponse({ success: false, error: "Porosia nuk u gjet." }, 404);
    return jsonResponse({ success: true, orderId, status: body.status, transportCompany });
  } catch (error) {
    console.error("Could not update order", error);
    return jsonResponse({ success: false, error: "Porosia nuk mund të përditësohej." }, 500);
  }
}

export async function onRequestDelete(context) {
  if (!isSameOrigin(context.request)) return jsonResponse({ success: false, error: "Kërkesa nuk lejohet." }, 403);
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: "Database binding DB not found" }, 503);

  const url = new URL(context.request.url);
  const id = field(url.searchParams.get("id") || url.searchParams.get("orderId"), 100);
  if (!id) return jsonResponse({ success: false, error: "Mungon numri i porosisë." }, 400);
  try {
    const result = await db.prepare("DELETE FROM orders WHERE orderId = ?").bind(id).run();
    if (!result.meta?.changes) return jsonResponse({ success: false, error: "Porosia nuk u gjet." }, 404);
    return jsonResponse({ success: true, id });
  } catch (error) {
    console.error("Could not delete order", error);
    return jsonResponse({ success: false, error: "Porosia nuk mund të fshihej." }, 500);
  }
}
