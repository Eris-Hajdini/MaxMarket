import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequestPost as registerCustomer } from '../functions/api/customer/register.js';
import {
  onRequestDelete as logoutCustomer,
  onRequestGet as getCustomerSession,
  onRequestPost as loginCustomer
} from '../functions/api/customer/session.js';
import { onRequestGet as getProducts } from '../functions/api/products.js';
import { onRequestGet as getOrders, onRequestPost as createOrder } from '../functions/api/orders.js';
import { onRequestPost as loginAdmin } from '../functions/api/admin/session.js';
import { registerCustomerApi } from '../src/services/api.js';

class FakeD1 {
  accounts = [];
  sessions = new Map();
  orders = [];
  products = [{
    id: 'toy-1',
    name: 'Toy',
    price: 12,
    oldPrice: 20,
    discountBadge: '-40%',
    badge: '-40%',
    image: 'https://example.com/toy.jpg',
    stock: 10,
    rating: 5,
    reviews: 0
  }];

  prepare(sql) {
    const database = this;
    return {
      values: [],
      bind(...values) {
        this.values = values;
        return this;
      },
      async first() {
        if (sql.includes('FROM customer_accounts') && sql.includes('WHERE email')) {
          return database.accounts.find((account) => account.email.toLowerCase() === String(this.values[0]).toLowerCase()) || null;
        }
        if (sql.includes('FROM customer_sessions AS session')) {
          const [hash, now] = this.values;
          const session = database.sessions.get(hash);
          if (!session || session.expiresAt <= now) return null;
          const account = database.accounts.find((entry) => entry.id === session.customerId);
          return account ? {
            id: account.id,
            name: account.name,
            surname: account.surname,
            email: account.email
          } : null;
        }
        if (sql.includes('FROM products WHERE id = ?')) {
          return database.products.find((product) => product.id === String(this.values[0])) || null;
        }
        return null;
      },
      async all() {
        if (sql.includes('FROM products ORDER BY id ASC')) return { results: database.products };
        if (sql.includes('FROM orders WHERE customerId = ?')) {
          return { results: database.orders.filter((order) => order.customerId === this.values[0]) };
        }
        if (sql.includes('FROM orders')) return { results: database.orders };
        if (sql.includes('FROM products WHERE id IN')) {
          const ids = this.values.map(String);
          return { results: database.products.filter((product) => ids.includes(product.id)) };
        }
        return { results: [] };
      },
      async run() {
        if (sql.includes('INSERT INTO customer_accounts')) {
          const [id, name, surname, email, passwordHash, createdAt] = this.values;
          if (database.accounts.some((account) => account.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('UNIQUE constraint failed: customer_accounts.email');
          }
          database.accounts.push({ id, name, surname, email, passwordHash, createdAt });
          return { meta: { changes: 1 } };
        }
        if (sql.includes('INSERT INTO customer_sessions')) {
          const [sessionHash, customerId, expiresAt] = this.values;
          database.sessions.set(sessionHash, { customerId, expiresAt });
          return { meta: { changes: 1 } };
        }
        if (sql.includes('DELETE FROM customer_sessions')) {
          return { meta: { changes: database.sessions.delete(this.values[0]) ? 1 : 0 } };
        }
        if (sql.includes('DELETE FROM customer_accounts')) {
          database.accounts = database.accounts.filter((account) => account.id !== this.values[0]);
          return { meta: { changes: 1 } };
        }
        if (sql.includes('INSERT INTO orders')) {
          const [orderId, name, surname, email, phone, address, city, items, total, createdAt, customerId] = this.values;
          const parsedItems = JSON.parse(items);
          database.orders.push({
            orderId, name, surname, email, phone, address, city,
            items: parsedItems, total, createdAt, customerId, status: 'pending'
          });
          for (const item of parsedItems) {
            const product = database.products.find((entry) => entry.id === item.id);
            product.stock -= item.quantity;
          }
          return { meta: { changes: 1 } };
        }
        return { meta: { changes: 1 } };
      }
    };
  }
}

function request(path, { method = 'GET', body, cookie } = {}) {
  const headers = new Headers({ Origin: 'https://shop.example' });
  if (body) headers.set('Content-Type', 'application/json');
  if (cookie) headers.set('Cookie', cookie);
  return new Request(`https://shop.example/api${path}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {})
  });
}

function cookieFrom(response) {
  return response.headers.get('Set-Cookie').split(';', 1)[0];
}

const orderDetails = {
  name: 'Test',
  surname: 'Customer',
  email: 'test@example.com',
  phone: '+38344123456',
  address: 'Example Street 1',
  city: 'Prishtinë',
  items: [{ id: 'toy-1', quantity: 1 }]
};

test('customer sessions gate discounts and bind order history to the account', async () => {
  const env = { DB: new FakeD1() };
  const registration = await registerCustomer({
    request: request('/customer/register', {
      method: 'POST',
      body: { name: 'Test', surname: 'Customer', email: 'test@example.com', password: 'P@ssword1234' }
    }),
    env
  });
  assert.equal(registration.status, 201);
  assert.match(env.DB.accounts[0].passwordHash, /^100000:/);
  const registeredUser = (await registration.json()).user;
  assert.equal(registeredUser.role, 'client');
  assert.ok(registeredUser.id);
  assert.equal('passwordHash' in registeredUser, false);

  const wrongPassword = await loginCustomer({
    request: request('/customer/session', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'wrong-password' }
    }),
    env
  });
  assert.equal(wrongPassword.status, 401);

  const successfulLogin = await loginCustomer({
    request: request('/customer/session', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'P@ssword1234' }
    }),
    env
  });
  assert.equal(successfulLogin.status, 200);
  const memberCookie = cookieFrom(successfulLogin);
  const restoredSession = await getCustomerSession({
    request: request('/customer/session', { cookie: memberCookie }),
    env
  });
  assert.equal(restoredSession.status, 200);
  assert.equal((await restoredSession.json()).user.id, registeredUser.id);

  const guestProducts = await getProducts({ request: request('/products'), env });
  const guestProduct = (await guestProducts.json()).data[0];
  assert.equal(guestProduct.price, 20);
  assert.equal(guestProduct.oldPrice, null);
  assert.equal(guestProduct.discountBadge, null);
  assert.equal(guestProduct.badge, null);

  const memberProducts = await getProducts({
    request: request('/products', { cookie: memberCookie }),
    env
  });
  const memberProduct = (await memberProducts.json()).data[0];
  assert.equal(memberProduct.price, 12);
  assert.equal(memberProduct.oldPrice, 20);
  assert.equal(memberProduct.discountBadge, '-40%');

  const guestOrder = await createOrder({
    request: request('/orders', { method: 'POST', body: orderDetails }),
    env
  });
  assert.equal(guestOrder.status, 201);
  const guestOrderData = (await guestOrder.json()).order;
  assert.equal(guestOrderData.total, 22.5);
  assert.equal(guestOrderData.customerId, null);

  const memberOrder = await createOrder({
    request: request('/orders', { method: 'POST', body: orderDetails, cookie: memberCookie }),
    env
  });
  assert.equal(memberOrder.status, 201);
  const memberOrderData = (await memberOrder.json()).order;
  assert.equal(memberOrderData.total, 14.5);
  assert.equal(memberOrderData.customerId, registeredUser.id);

  const memberHistory = await getOrders({
    request: request('/orders', { cookie: memberCookie }),
    env
  });
  const history = (await memberHistory.json()).data;
  assert.equal(history.length, 1);
  assert.equal(history[0].orderId, memberOrderData.orderId);

  const guestHistory = await getOrders({ request: request('/orders'), env });
  assert.equal(guestHistory.status, 401);

  const logout = await logoutCustomer({
    request: request('/customer/session', { method: 'DELETE', cookie: memberCookie }),
    env
  });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('Set-Cookie'), /Max-Age=0/);
});

test('admin sign-in accepts the Admin username but retains the configured password', async () => {
  const env = { ADMIN_PASSWORD: 'strong-configured-password', ADMIN_SESSION_SECRET: 'session-signing-secret' };
  const validLogin = await loginAdmin({
    request: request('/admin/session', {
      method: 'POST',
      body: { username: 'Admin', password: 'strong-configured-password' }
    }),
    env
  });
  assert.equal(validLogin.status, 200);
  assert.equal((await validLogin.json()).user.email, 'Admin');
  assert.match(validLogin.headers.get('Set-Cookie'), /__Host-maxmarket_admin=/);

  const weakPassword = await loginAdmin({
    request: request('/admin/session', {
      method: 'POST',
      body: { username: 'Admin', password: 'Admin' }
    }),
    env
  });
  assert.equal(weakPassword.status, 401);
});

test('customer registration shows a helpful message for non-JSON server errors', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('error code: 1101', { status: 500 });
  try {
    await assert.rejects(
      registerCustomerApi({ name: 'Test', surname: 'Customer', email: 'test@example.com', password: 'P@ssword1234' }),
      /Llogaria nuk mund të krijohej/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
