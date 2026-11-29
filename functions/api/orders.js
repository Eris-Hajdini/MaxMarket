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
    const { results } = await db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all();
    const orders = results.map(row => {
      const items = typeof row.items === 'string' ? JSON.parse(row.items || '[]') : (row.items || []);
      return {
        orderId: row.orderId,
        id: row.orderId,
        name: row.name || '',
        surname: row.surname || '',
        email: row.email || '',
        phone: row.phone || '',
        address: row.address || '',
        city: row.city || '',
        items,
        total: Number(row.total || 0),
        status: row.status || 'pending',
        transportCompany: row.transportCompany || '',
        paymentMethod: row.paymentMethod || 'cod',
        createdAt: row.createdAt || ''
      };
    });
    return jsonResponse({ success: true, data: orders });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPost(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const order = await context.request.json();
    const orderId = String(order.orderId || order.id || `MAX-${Math.floor(100000 + Math.random() * 900000)}`);
    const name = order.name || '';
    const surname = order.surname || '';
    const email = order.email || '';
    const phone = order.phone || '';
    const address = order.address || '';
    const city = order.city || 'Prishtinë';
    const items = JSON.stringify(order.items || []);
    const total = Number(order.total || 0);
    const status = order.status || 'pending';
    const transportCompany = order.transportCompany || '';
    const paymentMethod = order.paymentMethod || 'cod';
    const createdAt = order.createdAt || new Date().toISOString();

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

    // Decrement stock for purchased items if available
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
            console.error('Failed to update stock for item', item.id, e);
          }
        }
      }
    }

    return jsonResponse({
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
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPut(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const body = await context.request.json();
    const orderId = String(body.orderId || body.id || '');
    if (!orderId) return jsonResponse({ error: 'Missing order id' }, 400);

    const status = body.status;
    const transportCompany = body.transportCompany;

    if (status !== undefined && transportCompany !== undefined) {
      await db.prepare('UPDATE orders SET status = ?, transportCompany = ? WHERE orderId = ?')
        .bind(status, transportCompany, orderId).run();
    } else if (status !== undefined) {
      await db.prepare('UPDATE orders SET status = ? WHERE orderId = ?')
        .bind(status, orderId).run();
    } else if (transportCompany !== undefined) {
      await db.prepare('UPDATE orders SET transportCompany = ? WHERE orderId = ?')
        .bind(transportCompany, orderId).run();
    }

    return jsonResponse({ success: true, orderId, status, transportCompany });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestDelete(context) {
  const db = context.env.DB;
  if (!db) return jsonResponse({ error: 'Database binding DB not found' }, 500);

  try {
    const url = new URL(context.request.url);
    let id = url.searchParams.get('id') || url.searchParams.get('orderId');
    if (!id) {
      const body = await context.request.json().catch(() => ({}));
      id = body.orderId || body.id;
    }
    if (!id) return jsonResponse({ error: 'Missing id parameter' }, 400);

    await db.prepare('DELETE FROM orders WHERE orderId = ?').bind(String(id)).run();
    return jsonResponse({ success: true, id });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
