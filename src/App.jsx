import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import StorefrontHome from './components/StorefrontHome';
import ProductCard from './components/ProductCard';
import TrustFeaturesStrip from './components/TrustFeaturesStrip';
import CartModal from './components/CartModal';
import WishlistModal from './components/WishlistModal';
import QuickViewModal from './components/QuickViewModal';
import AuthModal from './components/AuthModal';
import AddProductModal from './components/AddProductModal';
import EditProductModal from './components/EditProductModal';
import EditProductSelectorModal from './components/EditProductSelectorModal';
import CheckoutModal from './components/CheckoutModal';
import OrdersModal from './components/OrdersModal';
import CustomerOrdersModal from './components/CustomerOrdersModal';
import Footer from './components/Footer';
import LogoIntro from './components/LogoIntro';
import AdminDashboard from './components/AdminDashboard';
import { PRODUCTS as initialProducts, CATEGORIES } from './data';
import {
  getProducts,
  addProductApi,
  updateProductApi,
  deleteProductApi,
  getCategories,
  addCategoryApi,
  deleteCategoryApi,
  getOrders,
  createOrderApi,
  updateOrderApi,
  deleteOrderApi,
  getSiteSettings,
  getAdminSession,
  getCustomerSession,
  logoutAdminApi,
  logoutCustomerApi,
  trackOrderApi
} from './services/api';
import { ArrowRight, PlusCircle, ShieldCheck, Truck, LayoutDashboard, UserRound } from 'lucide-react';

const STORAGE_KEY = 'mixzone_products_v5';
const ORDERS_STORAGE_KEY = 'mixzone_orders_list_v2';
const CATEGORIES_STORAGE_KEY = 'mixzone_categories_v5';
const USER_STORAGE_KEY = 'mixzone_auth_user_v3';
const VIEW_MODE_STORAGE_KEY = 'mixzone_auth_view_v3';
const SITE_SETTINGS_STORAGE_KEY = 'mixzone_site_settings_v1';
const CART_STORAGE_KEY = 'mixzone_cart_v1';
const WISHLIST_STORAGE_KEY = 'mixzone_wishlist_v1';

const DEFAULT_SITE_SETTINGS = {
  topbarText: 'Dërgesa në të gjithë Kosovën • Pagesë gjatë pranimit',
  heroImage: '/mixzone-hero-products.png',
  heroImageCustom: false,
  // Contact details are still loaded from the existing store settings.
  contactPhone: '+383 44 123 456',
  contactEmail: 'info@mixzone-ks.com',
  contactAddress: 'Prishtinë, Kosovë',
  contactHours: 'E Hënë – E Shtunë: 08:00 – 20:00',
  contactBrandDesc: 'Gjithçka thelbësore për një shtëpi më të mirë. Produkte cilësore me dërgesë në të gjithë Kosovën.'
};

function applyDiscountVisibility(product, canSeeDiscounts) {
  if (!product || typeof product !== 'object') return product;
  const hasDiscount = Number(product.oldPrice) > Number(product.price);
  if (canSeeDiscounts) return product;
  return {
    ...product,
    price: hasDiscount ? Number(product.oldPrice) : Number(product.price),
    oldPrice: null,
    discountBadge: null,
    badge: hasDiscount || /^-\d+(?:\.\d+)?%$/.test(String(product.badge || '')) ? null : product.badge
  };
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const canSeeDiscounts = Boolean(currentUser?.role === 'admin' ||
    (currentUser?.role === 'client' && currentUser.id));

  const [viewMode, setViewMode] = useState('store');
  const [showIntro, setShowIntro] = useState(false);
  const [apiNotice, setApiNotice] = useState('');

  const [isLoginIntro, setIsLoginIntro] = useState(false);
  const [loginUser, setLoginUser] = useState(null);
  const [storePage, setStorePage] = useState('home'); // 'home' (no products) or 'products' (all products)
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Keep the existing store settings for the announcement and contact details.
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SITE_SETTINGS;
  });

  // Initial load from Cloudflare D1 Database (with fallback to localStorage/cache)
  useEffect(() => {
    let isMounted = true;
    getProducts().then((data) => {
      if (isMounted && Array.isArray(data)) {
        setProductsList(data);
      }
    });
    getCategories().then((data) => {
      if (isMounted && Array.isArray(data)) {
        setCategoriesList(data);
      }
    });
    getSiteSettings('hero').then((data) => {
      if (isMounted && data) {
        setSiteSettings((prev) => ({ ...prev, ...data }));
      }
    });
    Promise.all([
      getAdminSession().catch((error) => {
        console.warn('Could not restore admin session:', error.message);
        return false;
      }),
      getCustomerSession().catch((error) => {
        console.warn('Could not restore customer session:', error.message);
        return null;
      })
    ]).then(([adminAuthenticated, customer]) => {
      if (!isMounted) return;
      const restoredUser = adminAuthenticated
        ? { name: 'Administrator', email: 'Admin', role: 'admin' }
        : customer;
      if (!restoredUser) return;
      setCurrentUser(restoredUser);
      setViewMode(adminAuthenticated ? 'admin' : 'store');
      setShowIntro(false);
      getOrders().then((data) => {
        if (isMounted && Array.isArray(data)) setOrders(data);
      }).catch((error) => {
        if (isMounted) setApiNotice(error.message || 'Porositë nuk mund të ngarkoheshin.');
      });
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Remove client-side identity and order data from the previous local-only login flow.
  useEffect(() => {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    } catch (e) {}
  }, [viewMode]);

  // Load categories from localStorage if available, otherwise initial CATEGORIES
  const [categoriesList, setCategoriesList] = useState(() => {
    try {
      const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Could not load stored categories", e);
    }
    return CATEGORIES;
  });

  // Save categories to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categoriesList));
    } catch (e) {
      console.error("Could not save categories to localStorage", e);
    }
  }, [categoriesList]);

  const handleAddCategory = async (newCat) => {
    try {
      const savedCategory = await addCategoryApi(newCat);
      setCategoriesList((prev) => {
        if (prev.some((category) => category.id === savedCategory.id)) {
          return prev.map((category) => category.id === savedCategory.id ? savedCategory : category);
        }
        return [...prev, savedCategory];
      });
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Kategoria nuk mund të ruhej.');
      return false;
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await deleteCategoryApi(catId);
      setCategoriesList((prev) => prev.filter((category) => category.id !== catId));
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Kategoria nuk mund të fshihej.');
      return false;
    }
  };

  // Load products from localStorage if available, otherwise initialProducts
  const [productsList, setProductsList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter((product) => product && typeof product === 'object').map((p, idx) => ({
            ...p,
            stock: typeof p.stock === 'number' ? p.stock : (35 + ((idx * 9) % 25))
          }));
        }
      }
    } catch (e) {
      console.error("Could not load stored products", e);
    }
    return initialProducts.map((p, idx) => ({
      ...p,
      stock: typeof p.stock === 'number' ? p.stock : (35 + ((idx * 9) % 25))
    }));
  });

  const [orders, setOrders] = useState([]);

  // Save products to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(
        productsList.map((product) => applyDiscountVisibility(product, canSeeDiscounts))
      ));
    } catch (e) {
      console.error("Could not save products to localStorage", e);
    }
  }, [productsList, canSeeDiscounts]);

  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      return Array.isArray(saved)
        ? saved.filter((item) => item && typeof item === 'object').map((item) => applyDiscountVisibility(item, false))
        : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
      return Array.isArray(saved)
        ? saved.filter((item) => item && typeof item === 'object').map((item) => applyDiscountVisibility(item, false))
        : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(
        cart.map((item) => applyDiscountVisibility(item, canSeeDiscounts))
      ));
    } catch (error) {
      console.warn('Could not persist cart:', error.message);
    }
  }, [cart, canSeeDiscounts]);
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(
        wishlist.map((item) => applyDiscountVisibility(item, canSeeDiscounts))
      ));
    } catch (error) {
      console.warn('Could not persist wishlist:', error.message);
    }
  }, [wishlist, canSeeDiscounts]);

  const visibleProducts = useMemo(
    () => productsList.map((product) => applyDiscountVisibility(product, canSeeDiscounts)),
    [productsList, canSeeDiscounts]
  );
  const visibleWishlist = useMemo(() => wishlist.map((item) => {
    const product = visibleProducts.find((entry) => String(entry.id) === String(item.id));
    return product ? { ...item, ...product } : applyDiscountVisibility(item, canSeeDiscounts);
  }), [wishlist, visibleProducts, canSeeDiscounts]);
  const visibleCart = useMemo(() => cart.map((item) => {
    const product = visibleProducts.find((entry) => String(entry.id) === String(item.id));
    if (!product || Number(product.stock) <= 0) return null;
    return {
      ...item,
      ...product,
      price: Number(product.price),
      quantity: Math.min(item.quantity, Number(product.stock))
    };
  }).filter(Boolean), [cart, visibleProducts]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isCustomerOrdersOpen, setIsCustomerOrdersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Authentication & Admin State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Cart operations
  const handleAddToCart = (product) => {
    const qty = product.quantity || 1;
    const stock = Number(product.stock) || 0;
    if (stock <= 0) {
      setApiNotice('Ky produkt aktualisht nuk është në stok.');
      return;
    }

    const existing = cart.find((item) => String(item.id) === String(product.id));
    const requestedQuantity = (existing?.quantity || 0) + qty;
    const quantity = Math.min(requestedQuantity, stock);
    setCart((prev) => {
      if (prev.some((item) => String(item.id) === String(product.id))) {
        return prev.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, price: Number(product.price), stock, quantity }
            : item
        );
      }
      return [...prev, { ...product, price: Number(product.price), quantity: Math.min(qty, stock) }];
    });
    setApiNotice(quantity < requestedQuantity
      ? `Mund të shtoni deri në ${stock} copë të këtij produkti.`
      : '');
  };

  const handleUpdateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const product = productsList.find((entry) => String(entry.id) === String(id));
            const stock = Number(product?.stock ?? item.stock) || 0;
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: Math.min(newQty, stock) } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Wishlist toggle
  const handleToggleWishlist = (product) => {
    setWishlist((prev) => {
      if (prev.some((item) => String(item.id) === String(product.id))) {
        return prev.filter((item) => String(item.id) !== String(product.id));
      }
      return [...prev, product];
    });
  };

  // Login Handler: Show logo intro first, then go to admin or store
  const handleLoginSuccess = (user) => {
    if (user.role === 'admin') {
      setLoginUser(user);
      setIsLoginIntro(true);
      setShowIntro(true);
      setIsAuthOpen(false);
    } else {
      setLoginUser(user);
      setIsLoginIntro(true);
      setShowIntro(true);
      setIsAuthOpen(false);
    }
  };

  const handleFinishIntro = async () => {
    setShowIntro(false);
    if (isLoginIntro && loginUser) {
      setCurrentUser(loginUser);
      setViewMode(loginUser.role === 'admin' ? 'admin' : 'store');
      try {
        const [freshProducts, freshOrders] = await Promise.all([
          getProducts({ requireNetwork: true }),
          getOrders()
        ]);
        setProductsList(freshProducts);
        setOrders(freshOrders);
        if (loginUser.role !== 'admin') {
          setCart((previousCart) => previousCart.map((item) => {
            const product = freshProducts.find((entry) => String(entry.id) === String(item.id));
            return product
              ? { ...item, ...product, price: Number(product.price), quantity: Math.min(item.quantity, Number(product.stock)) }
              : item;
          }));
          if (visibleCart.length > 0) setIsCheckoutOpen(true);
        }
      } catch (error) {
        setApiNotice(error.message || 'Të dhënat e llogarisë nuk mund të rifreskoheshin.');
      }
      setIsLoginIntro(false);
      setLoginUser(null);
    }
  };

  const handleLogout = async () => {
    try {
      if (currentUser?.role === 'admin') {
        await logoutAdminApi();
      } else if (currentUser?.id) {
        await logoutCustomerApi();
      }
    } catch (error) {
      setApiNotice(error.message || 'Sesioni nuk mund të mbyllej.');
      return;
    }
    setCurrentUser(null);
    setViewMode('store');
    setIsLoginIntro(false);
    setLoginUser(null);
    setShowIntro(true); // play the logo transition on logout too
    setOrders([]);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, 'store');
    } catch (e) {}
    try {
      setProductsList(await getProducts({ requireNetwork: true }));
    } catch (error) {
      setApiNotice(error.message || 'Produktet nuk mund të rifreskoheshin.');
    }
  };

  // Add Product Handler (Admin)
  const handleAddProduct = async (newProduct) => {
    try {
      const savedProduct = await addProductApi(newProduct);
      setProductsList((prev) => [savedProduct, ...prev]);
      setApiNotice('');
      return savedProduct;
    } catch (error) {
      setApiNotice(error.message || 'Produkti nuk mund të ruhej.');
      return false;
    }
  };

  // Edit Product Handler (Admin)
  const handleSaveEditedProduct = async (updatedProduct) => {
    try {
      const savedProduct = await updateProductApi(updatedProduct);
      setProductsList((prev) =>
        prev.map((item) => (String(item.id) === String(savedProduct.id) ? savedProduct : item))
      );
      setApiNotice('');
      return savedProduct;
    } catch (error) {
      setApiNotice(error.message || 'Produkti nuk mund të përditësohej.');
      return false;
    }
  };

  // Delete Product Handler (Admin)
  const handleDeleteProduct = async (productId) => {
    try {
      await deleteProductApi(productId);
      setProductsList((prev) => prev.filter((item) => String(item.id) !== String(productId)));
      setCart((prev) => prev.filter((item) => String(item.id) !== String(productId)));
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Produkti nuk mund të fshihej.');
      return false;
    }
  };

  const handleOrderPlaced = async (orderData) => {
    const { order: savedOrder, stock: updatedStock } = await createOrderApi(orderData);
    setOrders((prev) => [savedOrder, ...prev]);
    if (Array.isArray(savedOrder.items) && savedOrder.items.length > 0) {
      setProductsList((prev) =>
        prev.map((prod) => {
          const orderedItem = savedOrder.items.find(
            (item) => String(item.id) === String(prod.id)
          );
          if (orderedItem) {
            const currentStock = typeof prod.stock === 'number' ? prod.stock : 35;
            const orderedQty = Number(orderedItem.quantity) || 1;
            const fallbackStock = Math.max(0, currentStock - orderedQty);
            const availableStock = Number(updatedStock[String(prod.id)]);
            return {
              ...prod,
              stock: Number.isInteger(availableStock) ? availableStock : fallbackStock
            };
          }
          return prod;
        })
      );
    }
    setCart([]);
    if (savedOrder.customerId) {
      setCurrentUser((user) => user?.id
        ? user
        : {
            id: savedOrder.customerId,
            name: orderData.name,
            surname: orderData.surname,
            email: orderData.email,
            role: 'client'
          });
    } else if (!currentUser || currentUser.role !== 'admin') {
      setCurrentUser({ name: orderData.name, surname: orderData.surname, email: orderData.email, role: 'client' });
    }
    setApiNotice('');
    return savedOrder;
  };

  const handleTrackOrder = async (orderId, phone) => {
    const result = await trackOrderApi(orderId, phone);
    return result.order;
  };

  // Stock update handler (Admin inventory)
  const handleUpdateStock = async (productId, newStock) => {
    const stockVal = Math.max(0, parseInt(newStock) || 0);
    const product = productsList.find((item) => String(item.id) === String(productId));
    if (!product) return;
    await handleSaveEditedProduct({ ...product, stock: stockVal });
  };

  // Admin toggles order status: 'pending', 'on_the_way', 'completed'
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderApi({ orderId, status: newStatus });
      setOrders((prev) =>
        prev.map((order) => (order.orderId === orderId ? { ...order, status: newStatus } : order))
      );
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Statusi i porosisë nuk mund të ruhej.');
      return false;
    }
  };

  // Admin deletes order
  const handleDeleteOrder = async (orderId) => {
    try {
      await deleteOrderApi(orderId);
      setOrders((prev) => prev.filter((order) => order.orderId !== orderId));
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Porosia nuk mund të fshihej.');
      return false;
    }
  };

  // Admin sets transport company for order
  const handleUpdateTransport = async (orderId, company) => {
    try {
      await updateOrderApi({ orderId, transportCompany: company });
      setOrders((prev) =>
        prev.map((order) => (order.orderId === orderId ? { ...order, transportCompany: company } : order))
      );
      setApiNotice('');
      return true;
    } catch (error) {
      setApiNotice(error.message || 'Transportuesi nuk mund të ruhej.');
      return false;
    }
  };

  // Filter products by category and live search query
  const filteredProducts = visibleProducts.filter((p) => {
    let matchesCategory = true;
    if (activeCategory === 'offers') {
      matchesCategory = Number(p.oldPrice) > Number(p.price);
    } else if (activeCategory !== 'all') {
      const pCat = String(p.category || '').toLowerCase().trim();
      const aCat = String(activeCategory || '').toLowerCase().trim();
      matchesCategory = 
        pCat === aCat || 
        (aCat === 'kitchen' && (pCat === 'kuhinja' || pCat === 'kuzhine' || pCat === 'kuzhina')) ||
        (aCat === 'kuhinja' && (pCat === 'kitchen' || pCat === 'kuzhine' || pCat === 'kuzhina')) ||
        (aCat === 'storage' && (pCat === 'organizim' || pCat === 'ruajtje')) ||
        (aCat === 'organizim' && (pCat === 'storage' || pCat === 'ruajtje')) ||
        (aCat === 'cleaning' && (pCat === 'pastrimi' || pCat === 'pastrim')) ||
        (aCat === 'pastrimi' && (pCat === 'cleaning' || pCat === 'pastrim')) ||
        (aCat === 'dining' && (pCat === 'tavolina' || pCat === 'servirje')) ||
        (aCat === 'decor' && (pCat === 'shtepia' || pCat === 'home' || pCat === 'dekor')) ||
        (aCat === 'home' && (pCat === 'shtepia' || pCat === 'decor' || pCat === 'dekor')) ||
        (aCat === 'shtepia' && (pCat === 'decor' || pCat === 'bedding' || pCat === 'home'));
    }

    let matchesSearch = true;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      matchesSearch = 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q));
    }

    const matchesStock = !inStockOnly || Number(p.stock) > 0;
    return matchesCategory && matchesSearch && matchesStock;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'price-low') return Number(a.price) - Number(b.price);
    if (sortOrder === 'price-high') return Number(b.price) - Number(a.price);
    if (sortOrder === 'rating') {
      return Number(b.rating || 0) - Number(a.rating || 0) || Number(b.reviews || 0) - Number(a.reviews || 0);
    }
    if (sortOrder === 'newest') {
      const aCreated = Date.parse(a.createdAt || '');
      const bCreated = Date.parse(b.createdAt || '');
      if (Number.isFinite(aCreated) && Number.isFinite(bCreated)) return bCreated - aCreated;
      if (Number.isFinite(aCreated)) return -1;
      if (Number.isFinite(bCreated)) return 1;
      return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
    }
    return Number(b.rating || 0) - Number(a.rating || 0) || Number(b.reviews || 0) - Number(a.reviews || 0);
  });

  const isAdmin = currentUser && currentUser.role === 'admin';

  // Signed-in customers use the server-bound account ID; guests see only the order just placed.
  const clientUserOrders = currentUser && !isAdmin
    ? orders.filter((order) => currentUser.id
      ? String(order.customerId) === String(currentUser.id)
      : order.email?.toLowerCase() === currentUser.email?.toLowerCase())
    : [];

  // Check if LOGGED IN customer has an order "on the way"
  const onTheWayOrderForBanner = currentUser && !isAdmin && clientUserOrders.find((o) => o.status === 'on_the_way');

  return (
    <div className={`app-root ${isAdmin && viewMode === 'admin' ? 'admin-mode' : 'customer-store'}`}>
      {apiNotice && (
        <div className="app-notice" role="status">
          <span>{apiNotice}</span>
          <button type="button" onClick={() => setApiNotice('')} aria-label="Mbyll njoftimin">×</button>
        </div>
      )}
      {/* Clean White Logo Intro Transition matching screenshot */}
      {showIntro && (
        <LogoIntro
          onFinish={handleFinishIntro}
          isLogin={isLoginIntro}
          loginUser={loginUser}
          duration={2400}
        />
      )}

      {/* ADMIN DASHBOARD (When Admin is logged in and viewMode is 'admin') */}
      {isAdmin && viewMode === 'admin' ? (
        <AdminDashboard
          products={productsList}
          orders={orders}
          categories={categoriesList}
          onUpdateStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onUpdateTransport={handleUpdateTransport}
          onAddProduct={() => setIsAddProductOpen(true)}
          onEditProduct={(p) => setEditingProduct(p)}
          onOpenProductSelector={() => setIsSelectorOpen(true)}
          onSaveProduct={handleSaveEditedProduct}
          onUpdateStock={handleUpdateStock}
          onDeleteProduct={handleDeleteProduct}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onLogout={handleLogout}
        />
      ) : (
        <>
          {/* FLOATING TOP BAR FOR ADMIN BROWSING THE STOREFRONT */}
          {isAdmin && (
            <div className="admin-store-floating-header">
              <div className="admin-store-banner-inner">
                <div className="admin-banner-left">
                  <ShieldCheck size={18} color="#60a5fa" />
                  <span>
                    <strong>Paneli i Administratorit Aktiv</strong> — Po shfletoni dyqanin si klient
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    className="admin-return-dashboard-btn"
                    onClick={() => setViewMode('admin')}
                  >
                    <LayoutDashboard size={15} />
                    <span>Kthehu te Paneli Admin ↗</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      background: 'transparent',
                      border: '1px solid #475569',
                      color: '#cbd5e1',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: '600'
                    }}
                  >
                    Dil
                  </button>
                </div>
              </div>
            </div>
          )}

          <Navbar
            cartCount={visibleCart.reduce((s, i) => s + i.quantity, 0)}
            wishlistCount={wishlist.length}
            currentUser={currentUser}
            categories={categoriesList}
            topbarText={siteSettings.topbarText}
            activeCategory={activeCategory}
            currentPage={storePage}
            searchQuery={searchQuery}
            onNavigatePage={setStorePage}
            onSelectCategory={(catId) => {
              setActiveCategory(catId);
              setSearchQuery('');
            }}
            onSearchChange={(query) => {
              setSearchQuery(query);
              setActiveCategory('all');
              if (query.trim()) setStorePage('products');
            }}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenWishlist={() => setIsWishlistOpen(true)}
            onOpenCustomerOrders={() => setIsCustomerOrdersOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
          />

          {/* LIVE BANNER FOR CUSTOMER: Shown when their order is ON THE WAY! */}
          {onTheWayOrderForBanner && (
            <div className="client-ontheway-floating-banner" onClick={() => setIsCustomerOrdersOpen(true)}>
              <div className="container banner-inner">
                <div className="banner-left">
                  <span className="live-pulse-dot"></span>
                  <Truck size={20} className="banner-truck-icon" />
                  <span>
                    <strong>Porosia juaj ({onTheWayOrderForBanner.orderId}) është Rrugës!</strong> Korrieri i MixZone po vjen drejt adresës tuaj.
                  </span>
                </div>
                <button className="banner-view-btn">
                  Gjurmo Porosinë <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          <main>
            {storePage === 'home' ? (
              <StorefrontHome
                products={visibleProducts}
                categories={categoriesList}
                wishlist={visibleWishlist}
                onSelectCategory={(categoryId) => {
                  setActiveCategory(categoryId);
                  setSearchQuery('');
                  setStorePage('products');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onShowAll={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setStorePage('products');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onShowOffers={() => {
                  setActiveCategory('offers');
                  setSearchQuery('');
                  setStorePage('products');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onQuickView={setQuickViewProduct}
              />
            ) : (
              /* ── DEDICATED PRODUCTS PAGE VIEW (ALL PRODUCTS & CATEGORY FILTERING) ── */
              <div className="mz-products-page-view" id="products-section">
                <section className="mz-main-content mz-section-wrap" style={{ paddingTop: '28px', paddingBottom: '40px' }}>
                  {/* Breadcrumb / Back Navigation */}
                  <div className="mz-page-nav-bar">
                    <button 
                      className="mz-back-link" 
                      onClick={() => {
                        setStorePage('home');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      title="Kthehu te Faqja Kryesore"
                    >
                      ← Kthehu te Kreu
                    </button>
                    <div className="mz-page-breadcrumb">
                      <span 
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setStorePage('home');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        MixZone
                      </span>
                      <span>/</span>
                      <span className="current">Produktet</span>
                      {activeCategory !== 'all' && (
                        <>
                          <span>/</span>
                          <span className="current">
                            {activeCategory === 'offers' 
                              ? 'Ofertat' 
                              : (categoriesList.find(c => c.id === activeCategory)?.name || activeCategory)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Products Page Header Title & Subtitle */}
                  <div className="mz-products-page-header">
                    <div>
                      <h1 className="mz-products-page-title">
                        {searchQuery.trim()
                          ? 'Rezultatet e kërkimit'
                          : activeCategory === 'all'
                          ? 'Të gjitha produktet'
                          : activeCategory === 'offers'
                          ? 'Ofertat Speciale'
                          : (categoriesList.find(c => c.id === activeCategory)?.name || 'Kategoria')}
                      </h1>
                      <p className="mz-products-page-subtitle">
                        {searchQuery.trim()
                          ? `Kërkuat “${searchQuery.trim()}”`
                          : 'Zbuloni produkte të përzgjedhura për çdo kënd të shtëpisë.'}
                      </p>
                    </div>
                    <div className="mz-products-count-badge">
                      {sortedProducts.length} {sortedProducts.length === 1 ? 'produkt' : 'produkte'}
                    </div>
                  </div>

                  {/* Filter Tabs Bar (Të gjitha + all categories) */}
                  <div className="favorites-tabs-bar" style={{ marginTop: '14px', marginBottom: '22px' }}>
                    <button
                      className={`favorites-tab-btn ${activeCategory === 'all' ? 'active' : ''}`}
                      onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                    >
                      Të gjitha ({visibleProducts.length})
                    </button>

                    {categoriesList
                      .filter((c) => c.id !== 'all' && c.id !== 'offers')
                      .map((cat) => (
                        <button
                          key={cat.id}
                          className={`favorites-tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
                          onClick={() => {
                            setActiveCategory(cat.id);
                            setSearchQuery('');
                          }}
                        >
                          {cat.name}
                        </button>
                      ))}

                    <button
                      className={`favorites-tab-btn ${activeCategory === 'offers' ? 'active' : ''}`}
                      onClick={() => {
                        setActiveCategory('offers');
                        setSearchQuery('');
                      }}
                    >
                      Ofertat
                    </button>
                  </div>

                  {activeCategory === 'offers' && !canSeeDiscounts && (
                    <div className="store-member-offers-prompt">
                      <p>Zbritjet janë të rezervuara për anëtarët. Kyçu ose krijo llogari për t’i parë ofertat dhe çmimet me zbritje.</p>
                      <button type="button" onClick={() => setIsAuthOpen(true)}>
                        <UserRound size={15} /> Hyr / Krijo llogari
                      </button>
                    </div>
                  )}

                  <div className="store-catalog-tools">
                    <span className="store-catalog-result-count">
                      {sortedProducts.length} rezultate
                      {searchQuery.trim() && <> për <strong>“{searchQuery.trim()}”</strong></>}
                    </span>
                    <label className="store-stock-toggle">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(event) => setInStockOnly(event.target.checked)}
                      />
                      Vetëm në stok
                    </label>
                    <label className="store-sort-control">
                      <span>Rendit sipas</span>
                      <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                        <option value="featured">Të preferuarat</option>
                        <option value="newest">Më të rejat</option>
                        <option value="rating">Vlerësimi më i lartë</option>
                        <option value="price-low">Çmimi: nga i ulëti</option>
                        <option value="price-high">Çmimi: nga i larti</option>
                      </select>
                    </label>
                  </div>

                  {/* ADMIN ACTIONS: Shto Produktin+ & Edit Options */}
                  {isAdmin && (
                    <div className="admin-actions-bar">
                      <div className="admin-badge-indicator">
                        <ShieldCheck size={16} />
                        <span>Paneli Admin</span>
                      </div>

                      <button 
                        className="add-product-main-btn"
                        onClick={() => setIsAddProductOpen(true)}
                        id="shto-produktin-btn"
                      >
                        <PlusCircle size={20} />
                        <span>Shto Produktin+</span>
                      </button>

                    </div>
                  )}

                  {/* Live search active indicator */}
                  {/* Products Grid */}
                  {activeCategory === 'offers' && !canSeeDiscounts ? null : sortedProducts.length > 0 ? (
                    <div className="clean-products-grid">
                      {sortedProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          categoryName={categoriesList.find((category) => String(category.id) === String(product.category))?.name}
                          isWishlisted={visibleWishlist.some((item) => String(item.id) === String(product.id))}
                          onToggleWishlist={handleToggleWishlist}
                          onAddToCart={handleAddToCart}
                          onQuickView={(p) => setQuickViewProduct(p)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="clean-no-products">
                      <p>Nuk u gjet asnjë produkt për këtë zgjedhje.</p>
                      <button 
                        className="clean-reset-filter-btn"
                        onClick={() => {
                          setActiveCategory('all');
                          setSearchQuery('');
                        }}
                      >
                        Shfaq të gjitha produktet ({visibleProducts.length})
                      </button>
                    </div>
                  )}
                </section>

                {/* Trust Features Strip */}
                <TrustFeaturesStrip />
              </div>
            )}
          </main>

          {/* Footer */}
          <Footer
            siteSettings={siteSettings}
            onShowAll={() => {
              setActiveCategory('all');
              setSearchQuery('');
              setStorePage('products');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShowOffers={() => {
              setActiveCategory('offers');
              setSearchQuery('');
              setStorePage('products');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onTrackOrders={() => setIsCustomerOrdersOpen(true)}
          />
        </>
      )}

      {/* MODALS */}
      {isCartOpen && (
        <CartModal
          isOpen={true}
          cart={visibleCart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveFromCart={handleRemoveFromCart}
          onCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
        />
      )}

      {isWishlistOpen && (
        <WishlistModal
          isOpen={true}
          wishlist={visibleWishlist}
          onClose={() => setIsWishlistOpen(false)}
          onRemoveFromWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onOpenCart={() => {
            setIsWishlistOpen(false);
            setIsCartOpen(true);
          }}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={true}
          cart={visibleCart}
          currentUser={currentUser}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderPlaced={handleOrderPlaced}
          onViewMyOrders={() => {
            setIsCheckoutOpen(false);
            setIsCustomerOrdersOpen(true);
          }}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={true}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {quickViewProduct && (
        <QuickViewModal
          isOpen={true}
          product={quickViewProduct}
          isLoggedIn={canSeeDiscounts}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          isWishlisted={visibleWishlist.some((item) => String(item.id) === String(quickViewProduct.id))}
          onToggleWishlist={handleToggleWishlist}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      {isAdmin && isAddProductOpen && (
        <AddProductModal
          categories={categoriesList}
          onClose={() => setIsAddProductOpen(false)}
          onAddProduct={handleAddProduct}
        />
      )}

      {isAdmin && editingProduct && (
        <EditProductModal
          isOpen={true}
          product={editingProduct}
          categories={categoriesList}
          onClose={() => setEditingProduct(null)}
          onSave={(p) => {
            handleSaveEditedProduct(p);
            setEditingProduct(null);
          }}
          onSaveProduct={(p) => {
            handleSaveEditedProduct(p);
            setEditingProduct(null);
          }}
          onDelete={(id) => {
            handleDeleteProduct(id);
            setEditingProduct(null);
          }}
          onDeleteProduct={(id) => {
            handleDeleteProduct(id);
            setEditingProduct(null);
          }}
        />
      )}

      {isSelectorOpen && (
        <EditProductSelectorModal
          isOpen={true}
          products={productsList}
          onClose={() => setIsSelectorOpen(false)}
          onSelectProduct={(p) => {
            setIsSelectorOpen(false);
            setEditingProduct(p);
          }}
          onSelectProductToEdit={(p) => {
            setIsSelectorOpen(false);
            setEditingProduct(p);
          }}
          onDeleteProduct={handleDeleteProduct}
        />
      )}

      {isOrdersOpen && (
        <OrdersModal
          orders={orders}
          onClose={() => setIsOrdersOpen(false)}
          onUpdateStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onUpdateTransport={handleUpdateTransport}
        />
      )}

      {isCustomerOrdersOpen && (
        <CustomerOrdersModal
          orders={clientUserOrders}
          currentUser={currentUser}
          onClose={() => setIsCustomerOrdersOpen(false)}
          onTrackOrder={handleTrackOrder}
        />
      )}
    </div>
  );
}

export default App;
