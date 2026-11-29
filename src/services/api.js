import { PRODUCTS as initialProducts, CATEGORIES as initialCategories } from '../data';

const PRODUCTS_KEY = 'mixzone_products_v5';
const ORDERS_KEY = 'mixzone_orders_list_v2';
const CATEGORIES_KEY = 'mixzone_categories_v5';
const SETTINGS_KEY = 'mixzone_site_settings_v1';

// Base API URL (relative path works for both local preview with Pages functions and production)
const API_BASE = '/api';

/**
 * PRODUCTS API
 */
export async function getProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(data.data));
        return data.data;
      }
    }
  } catch (err) {
    console.warn('API getProducts fallback to cache:', err.message);
  }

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
  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.product) {
        return data.product;
      }
    }
  } catch (err) {
    console.warn('API addProduct fallback:', err.message);
  }
  return product;
}

export async function updateProductApi(product) {
  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.product) {
        return data.product;
      }
    }
  } catch (err) {
    console.warn('API updateProduct fallback:', err.message);
  }
  return product;
}

export async function deleteProductApi(productId) {
  try {
    const res = await fetch(`${API_BASE}/products?id=${encodeURIComponent(productId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn('API deleteProduct fallback:', err.message);
    return false;
  }
}

/**
 * CATEGORIES API
 */
export async function getCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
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
  try {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.category) return data.category;
    }
  } catch (err) {
    console.warn('API addCategory fallback:', err.message);
  }
  return category;
}

export async function deleteCategoryApi(categoryId) {
  try {
    const res = await fetch(`${API_BASE}/categories?id=${encodeURIComponent(categoryId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn('API deleteCategory fallback:', err.message);
    return false;
  }
}

/**
 * ORDERS API
 */
export async function getOrders() {
  try {
    const res = await fetch(`${API_BASE}/orders`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(data.data));
        return data.data;
      }
    }
  } catch (err) {
    console.warn('API getOrders fallback to cache:', err.message);
  }

  try {
    const saved = localStorage.getItem(ORDERS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  return [];
}

export async function createOrderApi(order) {
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.order) return data.order;
    }
  } catch (err) {
    console.warn('API createOrder fallback:', err.message);
  }
  return order;
}

export async function updateOrderApi(orderUpdate) {
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderUpdate)
    });
    return res.ok;
  } catch (err) {
    console.warn('API updateOrder fallback:', err.message);
    return false;
  }
}

export async function deleteOrderApi(orderId) {
  try {
    const res = await fetch(`${API_BASE}/orders?id=${encodeURIComponent(orderId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn('API deleteOrder fallback:', err.message);
    return false;
  }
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
  try {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value: settings })
    });
    return res.ok;
  } catch (err) {
    console.warn('API saveSiteSettings fallback:', err.message);
    return false;
  }
}
