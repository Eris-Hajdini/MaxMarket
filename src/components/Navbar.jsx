import React, { useState } from 'react';
import {
  Heart,
  Menu,
  PackageCheck,
  Search,
  ShoppingBag,
  UserRound,
  X
} from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Navbar({
  cartCount = 0,
  wishlistCount = 0,
  currentUser = null,
  categories = [],
  topbarText = '',
  activeCategory = 'all',
  currentPage = 'home',
  searchQuery = '',
  onNavigatePage,
  onSelectCategory,
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenCustomerOrders,
  onOpenAuth,
  onLogout
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const storeCategories = categories.filter((category) => category.id !== 'all' && category.id !== 'offers');
  const hasAccount = currentUser?.role === 'admin' ||
    (currentUser?.role === 'client' && Boolean(currentUser.id));
  const announcement = String(topbarText || 'Dërgesë në gjithë Kosovën · Pagesë gjatë pranimit')
    .replace(/kthime\s+t[ëe]\s+thjeshta/gi, '')
    .replace(/\s*[•·|]\s*(?:[•·|]\s*)+/g, ' · ')
    .replace(/^[\s•·|]+|[\s•·|]+$/g, '')
    .trim() || 'Dërgesë në gjithë Kosovën · Pagesë gjatë pranimit';

  const goHome = () => {
    setMobileMenuOpen(false);
    onNavigatePage?.('home');
    onSelectCategory?.('all');
    onSearchChange?.('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToProducts = () => {
    setMobileMenuOpen(false);
    onSelectCategory?.('all');
    onNavigatePage?.('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToOffers = () => {
    setMobileMenuOpen(false);
    onSelectCategory?.('offers');
    onNavigatePage?.('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCategory = (categoryId) => {
    setMobileMenuOpen(false);
    onSelectCategory?.(categoryId);
    onNavigatePage?.('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToContact = () => {
    setMobileMenuOpen(false);
    document.getElementById('footer-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    onNavigatePage?.('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAccount = () => {
    if (hasAccount) setUserMenuOpen((isOpen) => !isOpen);
    else onOpenAuth?.();
  };

  return (
    <header className="store-header">
      <div className="store-utility-bar">
        <span>{announcement}</span>
        <button type="button" onClick={onOpenCustomerOrders}>
          Ndiq porosinë <PackageCheck size={14} />
        </button>
      </div>

      <div className="store-header-main">
        <div className="store-header-primary">
          <button
            type="button"
            className="store-mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
            aria-label={mobileMenuOpen ? 'Mbyll menynë' : 'Hap menynë'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <div className="store-brand">
            <BrandLogo size={36} onClick={goHome} />
          </div>

          <form className="store-search-form" role="search" onSubmit={handleSearchSubmit}>
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              aria-label="Kërko në dyqan"
              placeholder="Kërko produkte, kategori..."
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="store-search-clear"
                onClick={() => onSearchChange?.('')}
                aria-label="Pastro kërkimin"
              >
                <X size={16} />
              </button>
            )}
            <button type="submit" className="store-search-submit" aria-label="Kërko">
              <Search size={18} />
              <span>Kërko</span>
            </button>
          </form>

          <div className="store-header-actions">
            <div className="store-account-wrap">
              <button type="button" className="store-header-action" onClick={openAccount} aria-label={hasAccount ? 'Llogaria' : 'Hyr në llogari'}>
                <UserRound size={20} />
                <span>{hasAccount ? 'Llogaria' : 'Hyr'}</span>
              </button>
              {userMenuOpen && hasAccount && currentUser && (
                <div className="store-account-menu">
                  <strong>{currentUser.name} {currentUser.surname}</strong>
                  {currentUser.email && <small>{currentUser.email}</small>}
                  {currentUser.role === 'client' && (
                    <button type="button" onClick={() => { setUserMenuOpen(false); onOpenCustomerOrders?.(); }}>
                      <PackageCheck size={16} /> Porositë e mia
                    </button>
                  )}
                  <button type="button" onClick={() => { setUserMenuOpen(false); onLogout?.(); }}>
                    Dil nga llogaria
                  </button>
                </div>
              )}
            </div>
            <button type="button" className="store-header-action" onClick={onOpenWishlist} aria-label={`Të preferuarat, ${wishlistCount} artikuj`}>
              <span className="store-action-icon">
                <Heart size={20} />
                {wishlistCount > 0 && <span className="store-action-count">{wishlistCount}</span>}
              </span>
              <span>Të ruajturat</span>
            </button>
            <button type="button" className="store-header-action" onClick={onOpenCart} aria-label={`Shporta, ${cartCount} artikuj`}>
              <span className="store-action-icon">
                <ShoppingBag size={20} />
                {cartCount > 0 && <span className="store-action-count">{cartCount}</span>}
              </span>
              <span>Shporta</span>
            </button>
          </div>
        </div>

        <form className="store-mobile-search" role="search" onSubmit={handleSearchSubmit}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Kërko në dyqan"
            placeholder="Kërko produkte..."
            value={searchQuery}
            onChange={(event) => onSearchChange?.(event.target.value)}
          />
          <button type="submit" aria-label="Kërko"><Search size={18} /></button>
        </form>
      </div>

      <nav className="store-category-nav" aria-label="Kategoritë e dyqanit">
        <button type="button" className={currentPage === 'home' ? 'active' : ''} onClick={goHome}>Kreu</button>
        <button type="button" className={currentPage === 'products' && activeCategory === 'all' ? 'active' : ''} onClick={goToProducts}>Produktet</button>
        {storeCategories.map((category) => (
          <button
            type="button"
            key={category.id}
            className={currentPage === 'products' && activeCategory === category.id ? 'active' : ''}
            onClick={() => selectCategory(category.id)}
          >
            {category.name}
          </button>
        ))}
        <button type="button" className={activeCategory === 'offers' && currentPage === 'products' ? 'active store-nav-offers' : 'store-nav-offers'} onClick={goToOffers}>
          Ofertat
        </button>
        <button type="button" onClick={goToContact}>Kontakti</button>
      </nav>

      {mobileMenuOpen && (
        <nav className="store-mobile-menu" aria-label="Menuja kryesore">
          <button type="button" onClick={goHome}>Kreu</button>
          <button type="button" onClick={goToProducts}>Të gjitha produktet</button>
          {storeCategories.map((category) => (
            <button type="button" key={category.id} onClick={() => selectCategory(category.id)}>{category.name}</button>
          ))}
          <button type="button" onClick={goToOffers}>Ofertat</button>
          <button type="button" onClick={goToContact}>Kontakti</button>
        </nav>
      )}
    </header>
  );
}
