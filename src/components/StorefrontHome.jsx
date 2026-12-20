import React from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, PackageCheck, Sparkles, Truck } from 'lucide-react';
import ProductCard from './ProductCard';

const CATEGORY_IMAGES = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
  storage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80',
  dining: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  home: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
};

function getNewestProducts(products) {
  return [...products].sort((a, b) => {
    const aCreated = Date.parse(a.createdAt || '');
    const bCreated = Date.parse(b.createdAt || '');
    if (Number.isFinite(aCreated) && Number.isFinite(bCreated)) return bCreated - aCreated;
    if (Number.isFinite(aCreated)) return -1;
    if (Number.isFinite(bCreated)) return 1;
    return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
  });
}

function ProductGrid({ products, categories, wishlist, onToggleWishlist, onAddToCart, onQuickView }) {
  return (
    <div className="storefront-product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          categoryName={categories.find((category) => String(category.id) === String(product.category))?.name}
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
  onSelectCategory,
  onShowAll,
  onShowOffers,
  onToggleWishlist,
  onAddToCart,
  onQuickView
}) {
  const visibleCategories = categories.filter((category) => category.id !== 'all' && category.id !== 'offers');
  const featuredProducts = [...products]
    .filter((product) => Number(product.stock) > 0)
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0) || Number(b.reviews || 0) - Number(a.reviews || 0));
  const deals = products
    .filter((product) => Number(product.oldPrice) > Number(product.price))
    .sort((a, b) => (Number(b.oldPrice) - Number(b.price)) - (Number(a.oldPrice) - Number(a.price)));
  const newestProducts = getNewestProducts(products);
  const heroProduct = featuredProducts[0] || products[0];
  const secondaryHeroProduct = featuredProducts.find((product) => String(product.id) !== String(heroProduct?.id));

  const scrollToCategories = () => {
    document.getElementById('store-categories')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderGrid = (items) => (
    <ProductGrid
      products={items}
      categories={categories}
      wishlist={wishlist}
      onToggleWishlist={onToggleWishlist}
      onAddToCart={onAddToCart}
      onQuickView={onQuickView}
    />
  );

  return (
    <div className="storefront-home">
      <section className="storefront-hero" aria-labelledby="storefront-hero-title">
        <div className="storefront-hero-copy">
          <div className="storefront-hero-eyebrow"><span className="storefront-eyebrow-dot" /> MIXZONE · LIVING, MADE EASY</div>
          <h1 id="storefront-hero-title">Më shumë lehtësi<br /><span>çdo ditë.</span></h1>
          <p>Gjëra të zgjuara për shtëpinë, të zgjedhura për ta bërë përditshmërinë pak më të lehtë.</p>
          <div className="storefront-hero-actions">
            <button type="button" className="storefront-button storefront-button-primary" onClick={onShowAll}>
              Shfleto produktet <ArrowRight size={17} />
            </button>
            <button type="button" className="storefront-button storefront-button-quiet" onClick={scrollToCategories}>
              Zbulo kategoritë
            </button>
          </div>
          <div className="storefront-hero-assurance">
            <span><Truck size={16} /> Dërgesë në Kosovë</span>
            <i aria-hidden="true" />
            <span><BadgeCheck size={16} /> Pagesë gjatë pranimit</span>
          </div>
        </div>

        <div className="storefront-hero-stage">
          <div className="storefront-hero-orbit storefront-hero-orbit-one" />
          <div className="storefront-hero-orbit storefront-hero-orbit-two" />
          {heroProduct ? (
            <button
              type="button"
              className="storefront-hero-main-product"
              onClick={() => onQuickView(heroProduct)}
              aria-label={`Shiko ${heroProduct.name}`}
            >
              <img src={heroProduct.image} alt="" />
              <span className="storefront-hero-product-tag">
                <Sparkles size={14} /> ZGJEDHJA E KLIENTËVE
              </span>
            </button>
          ) : (
            <img className="storefront-hero-empty-image" src="/mixzone-hero-products-transparent.png" alt="Produkte shtëpiake MixZone" />
          )}
          {heroProduct && (
            <div className="storefront-hero-product-card">
              <span className="storefront-hero-card-label">MË E PËLQYERA</span>
              <strong>{heroProduct.name}</strong>
              <div>
                <span>€{Number(heroProduct.price).toFixed(2)}</span>
                {Number(heroProduct.oldPrice) > Number(heroProduct.price) && <del>€{Number(heroProduct.oldPrice).toFixed(2)}</del>}
              </div>
              <button type="button" onClick={() => onQuickView(heroProduct)}>Shiko produktin <ArrowUpRight size={14} /></button>
            </div>
          )}
          {secondaryHeroProduct && (
            <button
              type="button"
              className="storefront-hero-secondary-product"
              onClick={() => onQuickView(secondaryHeroProduct)}
              aria-label={`Shiko ${secondaryHeroProduct.name}`}
            >
              <img src={secondaryHeroProduct.image} alt="" />
              <span><small>EDHE KJO MUND TË PËLQEJË</small><strong>{secondaryHeroProduct.name}</strong></span>
              <ArrowUpRight size={17} />
            </button>
          )}
          <div className="storefront-hero-inventory">
            <span>{products.length}</span>
            <small>produkte<br />në dyqan</small>
          </div>
        </div>
      </section>

      <section className="storefront-benefits" aria-label="Përfitimet e blerjes">
        <div><Truck size={21} /><span><strong>Dërgesë në Kosovë</strong><small>Porosit nga kudo</small></span></div>
        <div><BadgeCheck size={21} /><span><strong>Pagesë e sigurt</strong><small>Paguaj kur të mbërrijë porosia</small></span></div>
        <div><PackageCheck size={21} /><span><strong>Ndiq porosinë</strong><small>Shiko përditësimet e dorëzimit</small></span></div>
      </section>

      <section className="storefront-section storefront-categories" id="store-categories">
        <div className="storefront-section-heading">
          <div>
            <span className="storefront-kicker">GJENI VENDIN TUAJ TË FILLIMIT</span>
            <h2>Bli sipas kategorisë</h2>
          </div>
          <button type="button" className="storefront-link-button" onClick={onShowAll}>Të gjitha produktet <ArrowRight size={16} /></button>
        </div>
        <div className="storefront-category-grid">
          {visibleCategories.map((category, index) => {
            const count = products.filter((product) => String(product.category) === String(category.id)).length;
            return (
              <button
                type="button"
                className="storefront-category-card"
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
              >
                <span className={`storefront-category-image tone-${index % 4}`}>
                  <img
                    src={category.image || CATEGORY_IMAGES[category.id] || CATEGORY_IMAGES.home}
                    alt=""
                    loading="lazy"
                  />
                  <span className="storefront-category-count">{count}</span>
                </span>
                <span className="storefront-category-info">
                  <strong>{category.name}</strong>
                  <small>{count} {count === 1 ? 'produkt' : 'produkte'}</small>
                </span>
                <ArrowUpRight size={17} className="storefront-category-arrow" />
              </button>
            );
          })}
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="storefront-section storefront-featured">
          <div className="storefront-section-heading">
            <div>
              <span className="storefront-kicker">VLERËSUAR NGA KLIENTËT</span>
              <h2>Zgjedhje që vlejnë.</h2>
              <p>Produkte me vlerësimet më të larta nga katalogu ynë.</p>
            </div>
            <button type="button" className="storefront-link-button" onClick={onShowAll}>Shfleto gjithçka <ArrowRight size={16} /></button>
          </div>
          {renderGrid(featuredProducts.slice(0, 4))}
        </section>
      )}

      {deals.length > 0 && (
        <section className="storefront-deals">
          <div className="storefront-deals-copy">
            <span className="storefront-kicker">ÇMIME TË PËRDITËSUARA NGA DYQANI</span>
            <h2>Zgjedhje të mira.<br /><span>Çmime të mira.</span></h2>
            <p>Shfleto ofertat aktuale dhe shiko çmimin e ri pranë çmimit paraprak.</p>
            <button type="button" className="storefront-button storefront-button-white" onClick={onShowOffers}>
              Shiko të gjitha ofertat <ArrowRight size={17} />
            </button>
          </div>
          <div className="storefront-deal-list">
            {deals.slice(0, 3).map((product) => (
              <button type="button" className="storefront-deal-item" key={product.id} onClick={() => onQuickView(product)}>
                <span className="storefront-deal-image"><img src={product.image} alt="" loading="lazy" /></span>
                <span className="storefront-deal-info">
                  <strong>{product.name}</strong>
                  <small>€{Number(product.price).toFixed(2)} <del>€{Number(product.oldPrice).toFixed(2)}</del></small>
                </span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        </section>
      )}

      {newestProducts.length > 0 && (
        <section className="storefront-section storefront-new">
          <div className="storefront-section-heading">
            <div>
              <span className="storefront-kicker">SHTUAR SË FUNDI</span>
              <h2>Sapo në dyqan.</h2>
              <p>Shiko çfarë ka mbërritur së fundmi në dyqan.</p>
            </div>
            <button type="button" className="storefront-link-button" onClick={onShowAll}>Koleksioni i plotë <ArrowRight size={16} /></button>
          </div>
          {renderGrid(newestProducts.slice(0, 4))}
        </section>
      )}

      <section className="storefront-bottom-prompt">
        <div className="storefront-bottom-prompt-mark"><Sparkles size={23} /></div>
        <div><span className="storefront-kicker">GATI PËR NDRYSHIMIN E RADHËS?</span><h2>Diçka e vogël. Një shtëpi më e mirë.</h2></div>
        <button type="button" className="storefront-button storefront-button-primary" onClick={onShowAll}>Nis shfletimin <ArrowRight size={17} /></button>
      </section>
    </div>
  );
}
