import React, { useState, useRef, useEffect } from 'react';
import { Search, ArrowRight, ShoppingBag, User, X, Menu, Heart, LogOut, PackageCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Navbar({
  cartCount = 0,
  wishlistCount = 0,
  ordersCount = 0,
  pendingOrdersCount = 0,
  currentUser = null,
  hasClientOrders = false,
  categories = [],
  searchQuery = '',
  topbarText = '',
  onSearchChange,
  onSelectCategory,
  activeCategory = 'all',
  currentPage = 'home',
  onNavigatePage,
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
  onOpenCustomerOrders,
  onOpenAuth,
  onLogout,
  onReplayIntro
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchInputRef = useRef(null);
  const isAdmin = currentUser && currentUser.role === 'admin';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        if (searchInputRef.current) searchInputRef.current.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // When clicking Logo: return to Home page and scroll upfront to the very top
  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage('home');
    if (onSelectCategory) onSelectCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Categories click: go to Home and scroll to Categories section
  const handleScrollToCategories = () => {
    setMobileMenuOpen(false);
    if (currentPage !== 'home' && onNavigatePage) {
      onNavigatePage('home');
      setTimeout(() => {
        const el = document.getElementById('categories-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
    } else {
      const el = document.getElementById('categories-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Products click: go to dedicated Products page with all products
  const handleGoToProducts = () => {
    setMobileMenuOpen(false);
    if (onSelectCategory) onSelectCategory('all');
    if (onNavigatePage) onNavigatePage('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Offers click: go to dedicated Products page filtered to discounted offers
  const handleGoToOffers = () => {
    setMobileMenuOpen(false);
    if (onSelectCategory) onSelectCategory('offers');
    if (onNavigatePage) onNavigatePage('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Scroll to Contact / Footer section
  const handleScrollToContact = () => {
    setMobileMenuOpen(false);
    const el = document.getElementById('footer-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="mz-header mz-header-clean">
      {/* ── Single Clean Header Bar matching photo1: Logo (Left) | Kategoritë, Produktet, Ofertat, Kontakti (Center) | Icons (Right) ── */}
      <div className="mz-mainbar">
        <div className="mz-mainbar-inner">
          {/* Mobile hamburger menu toggle */}
          <button className="mz-mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu">
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Logo on Left - Clicking goes upfront to the top */}
          <div className="mz-logo-wrap" title="Kthehu në fillim (Upfront)">
            <BrandLogo
              size={36}
              onClick={handleLogoClick}
            />
          </div>

          {/* 4 Main Header Links: Kategoritë, Produktet, Ofertat, Kontakti */}
          <nav className="mz-unified-nav" aria-label="Navigimi Kryesor">
            <button
              className={`mz-nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={handleScrollToCategories}
              title="Kategoritë"
            >
              Kategoritë
            </button>
            <button
              className={`mz-nav-link ${currentPage === 'products' && activeCategory !== 'offers' ? 'active' : ''}`}
              onClick={handleGoToProducts}
              title="Produktet"
            >
              Produktet
            </button>
            <button
              className={`mz-nav-link ${currentPage === 'products' && activeCategory === 'offers' ? 'active' : ''}`}
              onClick={handleGoToOffers}
              title="Ofertat"
            >
              Ofertat
            </button>
            <button
              className="mz-nav-link"
              onClick={handleScrollToContact}
              title="Kontakti"
            >
              Kontakti
            </button>
          </nav>

          <form className="mz-store-search" role="search" onSubmit={handleSearchSubmit}>
            <Search size={17} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange && onSearchChange(event.target.value)}
              placeholder="Kërko produkte..."
              aria-label="Kërko produkte"
            />
            <button type="submit" aria-label="Shfaq rezultatet e kërkimit">
              <ArrowRight size={16} />
            </button>
          </form>

          {/* User Account, Wishlist & Cart Icons on the far right */}
          <div className="mz-icons-wrap">
            {/* User */}
            <div className="mz-icon-wrap" style={{ position: 'relative' }}>
              <button
                className="mz-icon-btn"
                onClick={() => currentUser ? setUserMenuOpen(!userMenuOpen) : onOpenAuth && onOpenAuth()}
                title={currentUser ? currentUser.name : 'Hyrja e administratorit'}
              >
                <User size={21} />
              </button>
              {userMenuOpen && currentUser && (
                <div className="mz-user-dropdown">
                  <div className="mz-user-name">{currentUser.name} {currentUser.surname}</div>
                  <div className="mz-user-email">{currentUser.email}</div>
                  <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px solid #f1f1f1' }} />
                  {currentUser.role === 'client' && (
                    <button className="mz-user-menu-btn" onClick={() => { setUserMenuOpen(false); onOpenCustomerOrders && onOpenCustomerOrders(); }}>
                      <PackageCheck size={14} /> Porositë e mia
                    </button>
                  )}
                  <button className="mz-user-menu-btn" onClick={() => { setUserMenuOpen(false); onLogout && onLogout(); }}>
                    <LogOut size={14} /> Dil
                  </button>
                </div>
              )}
            </div>

            <button className="mz-icon-btn" onClick={onOpenCustomerOrders} title="Gjurmo porosinë">
              <PackageCheck size={21} />
            </button>

            {/* Wishlist */}
            <button className="mz-icon-btn" onClick={onOpenWishlist} title="Lista e dëshirave">
              <Heart size={21} />
              {wishlistCount > 0 && <span className="mz-badge">{wishlistCount}</span>}
            </button>

            {/* Cart */}
            <button className="mz-icon-btn" onClick={onOpenCart} title="Shporta">
              <ShoppingBag size={21} />
              {cartCount > 0 && <span className="mz-badge">{cartCount}</span>}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile menu drawer ── */}
      {mobileMenuOpen && (
        <div className="mz-mobile-menu">
          <button className="mz-catlink" onClick={handleLogoClick}>Kreu</button>
          <button className="mz-catlink" onClick={handleScrollToCategories}>Kategoritë</button>
          <button className="mz-catlink" onClick={handleGoToProducts}>Produktet</button>
          <button className="mz-catlink" onClick={handleGoToOffers}>Ofertat</button>
          <button className="mz-catlink" onClick={handleScrollToContact}>Kontakti</button>
          <button className="mz-catlink" onClick={() => { setMobileMenuOpen(false); onOpenCustomerOrders && onOpenCustomerOrders(); }}>
            Gjurmo porosinë
          </button>
          <hr style={{ margin: '8px 16px', border: 'none', borderTop: '1px solid #f1f1f1' }} />
          {!currentUser ? (
            <button className="mz-catlink" onClick={() => { setMobileMenuOpen(false); onOpenAuth && onOpenAuth(); }}>Hyrja e administratorit</button>
          ) : (
            <>
              {currentUser.role === 'client' && (
                <button className="mz-catlink" onClick={() => { setMobileMenuOpen(false); onOpenCustomerOrders && onOpenCustomerOrders(); }}>
                  Porositë e mia
                </button>
              )}
              <button className="mz-catlink" onClick={() => { setMobileMenuOpen(false); onLogout && onLogout(); }}>Dil</button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
