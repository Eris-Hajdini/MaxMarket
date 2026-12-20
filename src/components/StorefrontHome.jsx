import React from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Box, Sparkles, Truck } from 'lucide-react';
import ProductCard from './ProductCard';

const CATEGORY_IMAGES = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
  storage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80',
  dining: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  home: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
};

function ProductGrid({ products, wishlist, onToggleWishlist, onAddToCart, onQuickView }) {
  return (
    <div className="storefront-product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={wishlist.some((item) => String(item.id) === String(product.id))}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}

export default function StorefrontHome({
  products = [],
  categories = [],
  wishlist = [],
  settings = {},
  onSelectCategory,
  onShowAll,
  onShowOffers,
  onToggleWishlist,
  onAddToCart,
  onQuickView
}) {
  const categoriesToShow = categories.filter((category) => category.id !== 'all' && category.id !== 'offers');
  const bestsellers = [...products]
    .sort((a, b) => Number(b.reviews || 0) - Number(a.reviews || 0))
    .slice(0, 4);
  const offers = products
    .filter((product) => Number(product.oldPrice) > Number(product.price))
    .slice(0, 4);
  const latest = [...products]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 4);
  const heroImage = settings.heroImageCustom && settings.heroImage
    ? settings.heroImage
    : '/mixzone-hero-products-transparent.png';
  const featuredProduct = bestsellers[0];

  const scrollToCategories = () => {
    document.getElementById('store-categories')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="storefront-home">
      <section className="storefront-hero" aria-labelledby="storefront-hero-title">
        <div className="storefront-hero-copy">
          <div className="storefront-eyebrow"><span /> PËR NJË SHTËPI QË JU NGJAN</div>
          <h1 id="storefront-hero-title">Gjërat e vogla.<br /><em>Ndryshimi i madh.</em></h1>
          <p>Ide të bukura dhe praktike për çdo kënd të shtëpisë. Zbuloni të preferuarat tuaja, me dërgesë në gjithë Kosovën.</p>
          <div className="storefront-hero-actions">
            <button type="button" className="storefront-button storefront-button-dark" onClick={onShowAll}>
              Zbulo koleksionin <ArrowRight size={17} />
            </button>
            <button type="button" className="storefront-text-button" onClick={scrollToCategories}>
              Shfleto kategoritë <ArrowDown size={16} />
            </button>
          </div>
          <div className="storefront-hero-proof">
            <span className="storefront-proof-icon"><BadgeCheck size={18} /></span>
            <span>Përzgjedhur me kujdes <strong>për jetën e përditshme</strong></span>
          </div>
        </div>
        <div className="storefront-hero-visual">
          <div className="storefront-hero-image">
            <img src={heroImage} alt="Përzgjedhje produktesh për shtëpinë nga MixZone" />
          </div>
          {featuredProduct && (
            <button
              type="button"
              className="storefront-hero-product"
              onClick={() => onQuickView(featuredProduct)}
              aria-label={`Shiko ${featuredProduct.name}`}
            >
              <span className="storefront-hero-product-label"><Sparkles size={14} /> MË E PËLQYERA</span>
              <strong>{featuredProduct.name}</strong>
              <span className="storefront-hero-product-link">Shiko produktin <ArrowUpRight size={15} /></span>
            </button>
          )}
          <div className="storefront-hero-stamp" aria-hidden="true">
            <span>SHTËPI</span><strong>e<br />bukur</strong><span>ÇDO DITË</span>
          </div>
        </div>
      </section>

      <section className="storefront-benefits" aria-label="Përfitimet e blerjes">
        <div><Truck size={20} /><span><strong>Dërgesë në gjithë Kosovën</strong><small>Shpejt dhe me kujdes</small></span></div>
        <div><BadgeCheck size={20} /><span><strong>Blerje pa shqetësime</strong><small>Pagesë gjatë pranimit</small></span></div>
        <div><Box size={20} /><span><strong>Përzgjedhje praktike</strong><small>Për çdo dhomë të shtëpisë</small></span></div>
      </section>

      <section className="storefront-section storefront-categories" id="store-categories">
        <div className="storefront-section-heading">
          <div><span className="storefront-kicker">GJENI INSPIRIMIN TUAJ</span><h2>Çfarë po kërkoni sot?</h2></div>
          <button type="button" className="storefront-link-button" onClick={onShowAll}>Shiko të gjitha <ArrowRight size={16} /></button>
        </div>
        <div className="storefront-category-grid">
          {categoriesToShow.map((category, index) => {
            const count = products.filter((product) => String(product.category) === String(category.id)).length;
            return (
              <button
                type="button"
                className={`storefront-category-card storefront-category-${index % 5}`}
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
              >
                <img
                  src={category.image || CATEGORY_IMAGES[category.id] || CATEGORY_IMAGES.home}
                  alt=""
                  loading="lazy"
                />
                <span className="storefront-category-shade" />
                <span className="storefront-category-copy">
                  <small>{count} {count === 1 ? 'produkt' : 'produkte'}</small>
                  <strong>{category.name}</strong>
                  <span className="storefront-category-arrow"><ArrowUpRight size={17} /></span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {bestsellers.length > 0 && (
        <section className="storefront-section storefront-picks" id="storefront-picks">
          <div className="storefront-section-heading">
            <div><span className="storefront-kicker">TË PËLQYERA NGA KLIENTËT</span><h2>Zgjedhje që ia vlejnë</h2><p>Artikujt më të vlerësuar nga koleksioni ynë.</p></div>
            <button type="button" className="storefront-link-button" onClick={onShowAll}>Shfleto produktet <ArrowRight size={16} /></button>
          </div>
          <ProductGrid products={bestsellers} wishlist={wishlist} onToggleWishlist={onToggleWishlist} onAddToCart={onAddToCart} onQuickView={onQuickView} />
        </section>
      )}

      {offers.length > 0 && (
        <section className="storefront-offer-section">
          <div className="storefront-offer-copy">
            <span className="storefront-kicker">MOMENTI I DUHUR PËR TË BLERË</span>
            <h2>Pak më shumë<br /><em>për pak më pak.</em></h2>
            <p>Shikoni produktet me çmime të veçanta dhe gjeni një arsye të re për ta dashur shtëpinë tuaj.</p>
            <button type="button" className="storefront-button storefront-button-light" onClick={onShowOffers}>
              Shiko ofertat <ArrowRight size={17} />
            </button>
          </div>
          <div className="storefront-offer-products">
            {offers.slice(0, 2).map((product) => (
              <button type="button" className="storefront-offer-product" key={product.id} onClick={() => onQuickView(product)}>
                <img src={product.image} alt="" loading="lazy" />
                <span><strong>{product.name}</strong><small>€{Number(product.price).toFixed(2)} <del>€{Number(product.oldPrice).toFixed(2)}</del></small></span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        </section>
      )}

      {latest.length > 0 && (
        <section className="storefront-section storefront-new">
          <div className="storefront-section-heading">
            <div><span className="storefront-kicker">SAPO NË DYQAN</span><h2>Gjetje të reja për shtëpinë</h2><p>Zbuloni shtesat më të fundit në koleksion.</p></div>
            <button type="button" className="storefront-link-button" onClick={onShowAll}>Shiko koleksionin <ArrowRight size={16} /></button>
          </div>
          <ProductGrid products={latest} wishlist={wishlist} onToggleWishlist={onToggleWishlist} onAddToCart={onAddToCart} onQuickView={onQuickView} />
        </section>
      )}

      <section className="storefront-closing">
        <span className="storefront-closing-sparkle"><Sparkles size={20} /></span>
        <p>Një shtëpi më e mirë fillon me një ide të vogël.</p>
        <button type="button" onClick={onShowAll}>Gjeni tuajën <ArrowRight size={16} /></button>
      </section>
    </div>
  );
}
