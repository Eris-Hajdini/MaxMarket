import { PRODUCTS as initialProducts, CATEGORIES as initialCategories } from '../data.js';

const PRODUCTS_KEY = 'mixzone_products_v5';
const CATEGORIES_KEY = 'mixzone_categories_v5';
const SETTINGS_KEY = 'mixzone_site_settings_v1';

// Base API URL (relative path works for both local preview with Pages functions and production)
const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  let data = {};
  try {
    const responseBody = await response.text();
    data = responseBody ? JSON.parse(responseBody) : {};
  } catch {
    data = {};
  }
  if (!response.ok) {
    const fallbackMessage = path === '/customer/register'
      ? 'Llogaria nuk mund të krijohej. Kontrolloni të dhënat dhe provoni përsëri.'
      : `Kërkesa dështoi (${response.status}).`;
    const error = new Error(data?.error || fallbackMessage);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function getAdminSession() {
  const data = await request('/admin/session');
  return Boolean(data.authenticated);
}

export async function getCustomerSession() {
  const data = await request('/customer/session');
  return data.authenticated && data.user ? data.user : null;
}

export async function loginCustomerApi(email, password) {
  const data = await request('/customer/session', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  return data.user;
}

export async function registerCustomerApi({ name, surname, email, password }) {
  const data = await request('/customer/register', {
    method: 'POST',
    body: JSON.stringify({ name, surname, email, password })
  });
  return data.user;
}

export async function logoutCustomerApi() {
  await request('/customer/session', { method: 'DELETE' });
}

export async function loginAdminApi(username, password) {
  const data = await request('/admin/session', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  return data.user;
}

export async function logoutAdminApi() {
  await request('/admin/session', { method: 'DELETE' });
}

/**
 * PRODUCTS API
 */
export async function getProducts({ requireNetwork = false } = {}) {
  try {
    const res = await fetch(`${API_BASE}/products`, { credentials: 'same-origin' });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(data.data));
        return data.data;
      }
    }
    if (requireNetwork) throw new Error('Produktet nuk mund të rifreskoheshin.');
  } catch (err) {
    if (requireNetwork) throw err;
    console.warn('API getProducts fallback to cache:', err.message);
  }

  if (requireNetwork) throw new Error('Produktet nuk mund të rifreskoheshin. Kontrolloni lidhjen.');

  // Fallback to localStorage or default data
  try {
    const saved = localStorage.getItem(PRODUCTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}

  return initialProducts;
}

export async function addProductApi(product) {
  const data = await request('/products', { method: 'POST', body: JSON.stringify(product) });
  return data.product;
}

export async function updateProductApi(product) {
  const payload = { ...product };
  if (typeof payload.image === 'string' && payload.image.startsWith('data:image/') && payload.image.length > 90_000) {
    delete payload.image;
  }
  const data = await request('/products', { method: 'PUT', body: JSON.stringify(payload) });
  return data.product;
}

export async function deleteProductApi(productId) {
  await request(`/products?id=${encodeURIComponent(productId)}`, { method: 'DELETE' });
  return true;
}

/**
 * CATEGORIES API
 */
export async function getCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(data.data));
        return data.data;
      }
    }
  } catch (err) {
    console.warn('API getCategories fallback to cache:', err.message);
  }

  try {
    const saved = localStorage.getItem(CATEGORIES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}

  return initialCategories;
}

export async function addCategoryApi(category) {
  const payload = { ...category };
  if (typeof payload.image === 'string' && payload.image.startsWith('data:image/') && payload.image.length > 90_000) {
    delete payload.image;
  }
  const data = await request('/categories', { method: 'POST', body: JSON.stringify(payload) });
  return data.category;
}

export async function deleteCategoryApi(categoryId) {
  await request(`/categories?id=${encodeURIComponent(categoryId)}`, { method: 'DELETE' });
  return true;
}

/**
 * ORDERS API
 */
export async function getOrders() {
  const data = await request('/orders');
  return data.success && Array.isArray(data.data) ? data.data : [];
}

export async function createOrderApi(order) {
  const data = await request('/orders', {
    method: 'POST',
    body: JSON.stringify({
      name: order.name,
      surname: order.surname,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      items: order.items.map(item => ({ id: item.id, quantity: item.quantity }))
    })
  });
  return { order: data.order, stock: data.stock || {} };
}

export async function updateOrderApi(orderUpdate) {
  await request('/orders', { method: 'PUT', body: JSON.stringify(orderUpdate) });
  return true;
}

export async function deleteOrderApi(orderId) {
  await request(`/orders?id=${encodeURIComponent(orderId)}`, { method: 'DELETE' });
  return true;
}

export async function trackOrderApi(orderId, phone) {
  return request(`/orders?id=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(phone)}`);
}

/**
 * SITE SETTINGS API (Hero, Header texts, Floating badges)
 */
export async function getSiteSettings(key = 'hero') {
  try {
    const res = await fetch(`${API_BASE}/settings?key=${encodeURIComponent(key)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.data));
        return data.data;
      }
    }
  } catch (err) {
    console.warn('API getSiteSettings fallback to cache:', err.message);
  }

  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}

  return null;
}

export async function saveSiteSettingsApi(settings, key = 'hero') {
  const value = { ...settings };
  if (typeof value.heroImage === 'string' && value.heroImage.startsWith('data:image/') && value.heroImage.length > 90_000) {
    delete value.heroImage;
  }
  await request('/settings', {
    method: 'POST',
    body: JSON.stringify({ key, value })
  });
  return true;
}
