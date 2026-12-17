var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// api/ai-description.js
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(jsonResponse, "jsonResponse");
async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(onRequestOptions, "onRequestOptions");
var TONE_INSTRUCTIONS = {
  professional: "Shkruaj me ton profesional, t\xEB qart\xEB dhe informues, duke theksuar cil\xEBsin\xEB, materialet dhe p\xEBrdorimin praktik.",
  persuasive: "Shkruaj me ton bind\xEBs dhe t\xEBrheq\xEBs p\xEBr bler\xEBsin, duke theksuar p\xEBrfitimet kryesore dhe vler\xEBn p\xEBr sht\xEBpin\xEB.",
  short: "Shkruaj nj\xEB p\xEBrshkrim t\xEB shkurt\xEBr, t\xEB past\xEBr dhe konciz (2-3 fjali t\xEB qarta)."
};
function buildPrompt({ name, category, price, badge, currentDescription, keywords, tone }) {
  const toneGuide = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.professional;
  const parts = [
    `Emri i produktit: ${name}`,
    category ? `Kategoria: ${category}` : null,
    price ? `\xC7mimi: \u20AC${price}` : null,
    badge ? `Etiketa: ${badge}` : null,
    keywords ? `Fjal\xEB ky\xE7e / detaje shtes\xEB nga administratori: ${keywords}` : null,
    currentDescription ? `P\xEBrshkrimi aktual (p\xEBrmir\xEBsoje ose pasuroje): ${currentDescription}` : null
  ].filter(Boolean);
  return {
    system: [
      'Ti je nj\xEB ekspert i marketingut dhe e-commerce p\xEBr dyqanin online "MixZone" n\xEB Kosov\xEB (produkte sht\xEBpiake, kuzhine, dekor, banjo dhe tekstile).',
      "Shkruaj VET\xCBM p\xEBrshkrimin e produktit n\xEB gjuh\xEBn shqipe (pa tituj, pa thonj\xEBza, pa shpjegime shtes\xEB, pa markdown).",
      toneGuide,
      "P\xEBrdor 2 deri n\xEB 4 fjali natyrale, gramatikisht t\xEB sakta n\xEB shqip, t\xEB p\xEBrshtatshme direkt p\xEBr kart\xEBn e produktit."
    ].join(" "),
    user: `Gjenero nj\xEB p\xEBrshkrim t\xEBrheq\xEBs p\xEBr k\xEBt\xEB produkt:
${parts.join("\n")}`
  };
}
__name(buildPrompt, "buildPrompt");
function buildFallbackDescription({ name, category, price, badge, keywords, tone }) {
  const cleanName = String(name || "Ky produkt").trim();
  const catLabel = category ? ` n\xEB kategorin\xEB ${category}` : "";
  const kwText = keywords ? ` Ve\xE7an\xEBrisht i dalluar p\xEBr: ${keywords.trim()}.` : "";
  const badgeText = badge ? ` (${badge})` : "";
  if (tone === "short") {
    return `${cleanName}${badgeText} sjell cil\xEBsi t\xEB lart\xEB dhe dizajn praktik p\xEBr sht\xEBpin\xEB tuaj.${kwText} I p\xEBrshtatsh\xEBm p\xEBr p\xEBrdorim t\xEB p\xEBrditsh\xEBm me garanci cil\xEBsie nga MixZone.`;
  }
  if (tone === "persuasive") {
    return `P\xEBrmir\xEBsoni komoditetin e sht\xEBpis\xEB tuaj me ${cleanName}${badgeText} \u2013 zgjedhja ideale${catLabel} q\xEB bashkon eleganc\xEBn me funksionalitetin.${kwText} I krijuar nga materiale t\xEB q\xEBndrueshme p\xEBr p\xEBrdorim afatgjat\xEB${price ? `, tani me \xE7mim t\xEB shk\xEBlqyer prej \u20AC${price}` : ""}. Porosit tani me d\xEBrges\xEB t\xEB shpejt\xEB 24-48h n\xEB t\xEB gjith\xEB Kosov\xEBn!`;
  }
  return `${cleanName}${badgeText} \xEBsht\xEB nj\xEB artikull cil\xEBsor${catLabel}, i projektuar p\xEBr t\xEB ofruar praktik\xEB, estetik\xEB dhe q\xEBndrueshm\xEBri n\xEB p\xEBrdorim t\xEB p\xEBrditsh\xEBm.${kwText} Me punim t\xEB kujdessh\xEBm dhe dizajn modern, p\xEBrshtatet leht\xEBsisht me \xE7do ambient sht\xEBpiak dhe ofron vler\xEB t\xEB lart\xEB p\xEBr \xE7mimin e tij.`;
}
__name(buildFallbackDescription, "buildFallbackDescription");
async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const name = (body.name || "").trim();
    if (!name) {
      return jsonResponse({ success: false, error: "Emri i produktit \xEBsht\xEB i detyruesh\xEBm." }, 400);
    }
    const payload = {
      name,
      category: (body.category || "").trim(),
      price: body.price ? String(body.price).trim() : "",
      badge: (body.badge || "").trim(),
      currentDescription: (body.currentDescription || "").trim(),
      keywords: (body.keywords || "").trim(),
      tone: body.tone || "professional"
    };
    const { system, user } = buildPrompt(payload);
    if (context.env.AI && typeof context.env.AI.run === "function") {
      try {
        const aiResult = await context.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
          messages: [
            { role: "system", content: system },
            { role: "user", content: user }
          ],
          max_tokens: 280,
          temperature: 0.7
        });
        const text = (aiResult?.response || aiResult?.result?.response || "").trim();
        if (text) {
          return jsonResponse({ success: true, description: text, source: "workers-ai" });
        }
      } catch (aiErr) {
        console.error("Workers AI error:", aiErr);
      }
    }
    if (context.env.GEMINI_API_KEY) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(context.env.GEMINI_API_KEY)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${system}

${user}` }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 280 }
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return jsonResponse({ success: true, description: text, source: "gemini" });
          }
        }
      } catch (gemErr) {
        console.error("Gemini API error:", gemErr);
      }
    }
    return jsonResponse({
      success: true,
      description: buildFallbackDescription(payload),
      source: "smart-template"
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message || "Gabim gjat\xEB gjenerimit." }, 500);
  }
}
__name(onRequestPost, "onRequestPost");

// api/categories.js
function jsonResponse2(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(jsonResponse2, "jsonResponse");
async function onRequestOptions2() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(onRequestOptions2, "onRequestOptions");
async function onRequestGet(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse2({ error: "Database binding DB not found" }, 500);
  try {
    const { results } = await db.prepare("SELECT * FROM categories ORDER BY id ASC").all();
    const categories = results.map((row) => ({
      ...row,
      count: Number(row.count != null ? row.count : 0),
      itemCount: Number(row.count != null ? row.count : 0)
    }));
    return jsonResponse2({ success: true, data: categories });
  } catch (err) {
    return jsonResponse2({ success: false, error: err.message }, 500);
  }
}
__name(onRequestGet, "onRequestGet");
async function onRequestPost2(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse2({ error: "Database binding DB not found" }, 500);
  try {
    const cat = await context.request.json();
    const id = cat.id ? String(cat.id) : cat.name ? cat.name.toLowerCase().replace(/\s+/g, "-") : String(Date.now());
    const name = cat.name || "";
    const icon = cat.icon || "Sparkles";
    const image = cat.image || "";
    const badge = cat.badge || null;
    const count = Number(cat.count != null ? cat.count : cat.itemCount || 0);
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
    return jsonResponse2({
      success: true,
      category: { id, name, icon, image, badge, count, itemCount: count }
    });
  } catch (err) {
    return jsonResponse2({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPost2, "onRequestPost");
async function onRequestDelete(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse2({ error: "Database binding DB not found" }, 500);
  try {
    const url = new URL(context.request.url);
    let id = url.searchParams.get("id");
    if (!id) {
      const body = await context.request.json().catch(() => ({}));
      id = body.id;
    }
    if (!id) return jsonResponse2({ error: "Missing id parameter" }, 400);
    await db.prepare("DELETE FROM categories WHERE id = ?").bind(String(id)).run();
    return jsonResponse2({ success: true, id });
  } catch (err) {
    return jsonResponse2({ success: false, error: err.message }, 500);
  }
}
__name(onRequestDelete, "onRequestDelete");

// api/orders.js
function jsonResponse3(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(jsonResponse3, "jsonResponse");
async function onRequestOptions3() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(onRequestOptions3, "onRequestOptions");
async function onRequestGet2(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse3({ error: "Database binding DB not found" }, 500);
  try {
    const { results } = await db.prepare("SELECT * FROM orders ORDER BY createdAt DESC").all();
    const orders = results.map((row) => {
      const items = typeof row.items === "string" ? JSON.parse(row.items || "[]") : row.items || [];
      return {
        orderId: row.orderId,
        id: row.orderId,
        name: row.name || "",
        surname: row.surname || "",
        email: row.email || "",
        phone: row.phone || "",
        address: row.address || "",
        city: row.city || "",
        items,
        total: Number(row.total || 0),
        status: row.status || "pending",
        transportCompany: row.transportCompany || "",
        paymentMethod: row.paymentMethod || "cod",
        createdAt: row.createdAt || ""
      };
    });
    return jsonResponse3({ success: true, data: orders });
  } catch (err) {
    return jsonResponse3({ success: false, error: err.message }, 500);
  }
}
__name(onRequestGet2, "onRequestGet");
async function onRequestPost3(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse3({ error: "Database binding DB not found" }, 500);
  try {
    const order = await context.request.json();
    const orderId = String(order.orderId || order.id || `MAX-${Math.floor(1e5 + Math.random() * 9e5)}`);
    const name = order.name || "";
    const surname = order.surname || "";
    const email = order.email || "";
    const phone = order.phone || "";
    const address = order.address || "";
    const city = order.city || "Prishtin\xEB";
    const items = JSON.stringify(order.items || []);
    const total = Number(order.total || 0);
    const status = order.status || "pending";
    const transportCompany = order.transportCompany || "";
    const paymentMethod = order.paymentMethod || "cod";
    const createdAt = order.createdAt || (/* @__PURE__ */ new Date()).toISOString();
    await db.prepare(`
      INSERT INTO orders (orderId, name, surname, email, phone, address, city, items, total, status, transportCompany, paymentMethod, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(orderId) DO UPDATE SET
        name = excluded.name,
        surname = excluded.surname,
        email = excluded.email,
        phone = excluded.phone,
        address = excluded.address,
        city = excluded.city,
        items = excluded.items,
        total = excluded.total,
        status = excluded.status,
        transportCompany = excluded.transportCompany,
        paymentMethod = excluded.paymentMethod,
        createdAt = excluded.createdAt
    `).bind(orderId, name, surname, email, phone, address, city, items, total, status, transportCompany, paymentMethod, createdAt).run();
    if (Array.isArray(order.items)) {
      for (const item of order.items) {
        if (item.id && item.quantity) {
          try {
            await db.prepare(`
              UPDATE products 
              SET stock = MAX(0, stock - ?) 
              WHERE id = ?
            `).bind(Number(item.quantity), String(item.id)).run();
          } catch (e) {
            console.error("Failed to update stock for item", item.id, e);
          }
        }
      }
    }
    return jsonResponse3({
      success: true,
      order: {
        orderId,
        id: orderId,
        name,
        surname,
        email,
        phone,
        address,
        city,
        items: JSON.parse(items),
        total,
        status,
        transportCompany,
        paymentMethod,
        createdAt
      }
    });
  } catch (err) {
    return jsonResponse3({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPost3, "onRequestPost");
async function onRequestPut(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse3({ error: "Database binding DB not found" }, 500);
  try {
    const body = await context.request.json();
    const orderId = String(body.orderId || body.id || "");
    if (!orderId) return jsonResponse3({ error: "Missing order id" }, 400);
    const status = body.status;
    const transportCompany = body.transportCompany;
    if (status !== void 0 && transportCompany !== void 0) {
      await db.prepare("UPDATE orders SET status = ?, transportCompany = ? WHERE orderId = ?").bind(status, transportCompany, orderId).run();
    } else if (status !== void 0) {
      await db.prepare("UPDATE orders SET status = ? WHERE orderId = ?").bind(status, orderId).run();
    } else if (transportCompany !== void 0) {
      await db.prepare("UPDATE orders SET transportCompany = ? WHERE orderId = ?").bind(transportCompany, orderId).run();
    }
    return jsonResponse3({ success: true, orderId, status, transportCompany });
  } catch (err) {
    return jsonResponse3({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPut, "onRequestPut");
async function onRequestDelete2(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse3({ error: "Database binding DB not found" }, 500);
  try {
    const url = new URL(context.request.url);
    let id = url.searchParams.get("id") || url.searchParams.get("orderId");
    if (!id) {
      const body = await context.request.json().catch(() => ({}));
      id = body.orderId || body.id;
    }
    if (!id) return jsonResponse3({ error: "Missing id parameter" }, 400);
    await db.prepare("DELETE FROM orders WHERE orderId = ?").bind(String(id)).run();
    return jsonResponse3({ success: true, id });
  } catch (err) {
    return jsonResponse3({ success: false, error: err.message }, 500);
  }
}
__name(onRequestDelete2, "onRequestDelete");

// api/products.js
function jsonResponse4(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(jsonResponse4, "jsonResponse");
async function onRequestOptions4() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(onRequestOptions4, "onRequestOptions");
async function onRequestGet3(context) {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse4({ error: "Database binding DB not found" }, 500);
  }
  try {
    const { results } = await db.prepare("SELECT * FROM products ORDER BY id ASC").all();
    const products = results.map((row) => ({
      ...row,
      price: Number(row.price || 0),
      oldPrice: row.oldPrice != null ? Number(row.oldPrice) : null,
      rating: Number(row.rating || 5),
      reviews: Number(row.reviews || 0),
      stock: Number(row.stock != null ? row.stock : 10)
    }));
    return jsonResponse4({ success: true, data: products });
  } catch (err) {
    return jsonResponse4({ success: false, error: err.message }, 500);
  }
}
__name(onRequestGet3, "onRequestGet");
async function onRequestPost4(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse4({ error: "Database binding DB not found" }, 500);
  try {
    const p = await context.request.json();
    const id = String(p.id || Date.now());
    const sku = p.sku || `MZ-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const name = p.name || "Produkt i Ri";
    const price = Number(p.price || 0);
    const oldPrice = p.oldPrice != null ? Number(p.oldPrice) : null;
    const discountBadge = p.discountBadge || null;
    const category = p.category || "T\xEB Tjera";
    const stock = Number(p.stock != null ? p.stock : 50);
    const image = p.image || "";
    const description = p.description || "";
    const badge = p.badge || null;
    const rating = Number(p.rating || 5);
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
    return jsonResponse4({
      success: true,
      product: { id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews }
    });
  } catch (err) {
    return jsonResponse4({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPost4, "onRequestPost");
async function onRequestPut2(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse4({ error: "Database binding DB not found" }, 500);
  try {
    const p = await context.request.json();
    if (!p.id) return jsonResponse4({ error: "Missing product id" }, 400);
    const id = String(p.id);
    const name = p.name;
    const price = Number(p.price || 0);
    const oldPrice = p.oldPrice != null ? Number(p.oldPrice) : null;
    const discountBadge = p.discountBadge !== void 0 ? p.discountBadge : null;
    const category = p.category;
    const stock = Number(p.stock != null ? p.stock : 0);
    const image = p.image || "";
    const description = p.description || "";
    const badge = p.badge !== void 0 ? p.badge : null;
    const rating = Number(p.rating || 5);
    const reviews = Number(p.reviews || 1);
    await db.prepare(`
      UPDATE products SET
        name = ?, price = ?, oldPrice = ?, discountBadge = ?,
        category = ?, stock = ?, image = ?, description = ?,
        badge = ?, rating = ?, reviews = ?
      WHERE id = ?
    `).bind(name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews, id).run();
    return jsonResponse4({ success: true, product: p });
  } catch (err) {
    return jsonResponse4({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPut2, "onRequestPut");
async function onRequestDelete3(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse4({ error: "Database binding DB not found" }, 500);
  try {
    const url = new URL(context.request.url);
    let id = url.searchParams.get("id");
    if (!id) {
      const body = await context.request.json().catch(() => ({}));
      id = body.id;
    }
    if (!id) return jsonResponse4({ error: "Missing id parameter" }, 400);
    await db.prepare("DELETE FROM products WHERE id = ?").bind(String(id)).run();
    return jsonResponse4({ success: true, id });
  } catch (err) {
    return jsonResponse4({ success: false, error: err.message }, 500);
  }
}
__name(onRequestDelete3, "onRequestDelete");

// api/settings.js
function jsonResponse5(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(jsonResponse5, "jsonResponse");
async function onRequestOptions5() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
__name(onRequestOptions5, "onRequestOptions");
async function onRequestGet4(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse5({ error: "Database binding DB not found" }, 500);
  try {
    const url = new URL(context.request.url);
    const key = url.searchParams.get("key") || "hero";
    const row = await db.prepare("SELECT * FROM site_settings WHERE key = ?").bind(key).first();
    if (!row) {
      return jsonResponse5({ success: true, data: null });
    }
    const value = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
    return jsonResponse5({ success: true, key: row.key, data: value });
  } catch (err) {
    return jsonResponse5({ success: false, error: err.message }, 500);
  }
}
__name(onRequestGet4, "onRequestGet");
async function onRequestPost5(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse5({ error: "Database binding DB not found" }, 500);
  try {
    const body = await context.request.json();
    const key = body.key || "hero";
    const value = JSON.stringify(body.value !== void 0 ? body.value : body);
    await db.prepare(`
      INSERT INTO site_settings (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value
    `).bind(key, value).run();
    return jsonResponse5({ success: true, key, data: JSON.parse(value) });
  } catch (err) {
    return jsonResponse5({ success: false, error: err.message }, 500);
  }
}
__name(onRequestPost5, "onRequestPost");

// ../.wrangler/tmp/pages-erg1dH/functionsRoutes-0.42073268996414803.mjs
var routes = [
  {
    routePath: "/api/ai-description",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions]
  },
  {
    routePath: "/api/ai-description",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/categories",
    mountPath: "/api",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete]
  },
  {
    routePath: "/api/categories",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/categories",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions2]
  },
  {
    routePath: "/api/categories",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/orders",
    mountPath: "/api",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete2]
  },
  {
    routePath: "/api/orders",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/orders",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions3]
  },
  {
    routePath: "/api/orders",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/orders",
    mountPath: "/api",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut]
  },
  {
    routePath: "/api/products",
    mountPath: "/api",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete3]
  },
  {
    routePath: "/api/products",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/products",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions4]
  },
  {
    routePath: "/api/products",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/products",
    mountPath: "/api",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut2]
  },
  {
    routePath: "/api/settings",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/settings",
    mountPath: "/api",
    method: "OPTIONS",
    middlewares: [],
    modules: [onRequestOptions5]
  },
  {
    routePath: "/api/settings",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  }
];

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/path-to-regexp/dist.es2015/index.js
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/pages-template-worker.ts
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
export {
  pages_template_worker_default as default
};
