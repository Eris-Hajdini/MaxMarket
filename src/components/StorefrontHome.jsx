import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, PackageCheck, Sparkles, Truck } from 'lucide-react';
import ProductCard from './ProductCard';

const CATEGORY_IMAGES = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
  storage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80',
  dining: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  home: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
};

const HERO_SCENES = [
  {
    title: 'Lodra, shkollë & zyrë',
    eyebrow: 'IDE PËR MËSIM, PUNË DHE KOHË TË LIRË',
    items: [
      {
        title: 'Çanta & shkollë',
        note: 'Gati për çdo ditë',
        alt: 'Çantë shpine për shkollë',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80'
      },
      {
        title: 'Lodra',
        note: 'Ngjyra dhe lojë',
        alt: 'Lodra shumëngjyrëshe për fëmijë',
        image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=80'
      },
      {
        title: 'Pajisje zyre',
        note: 'Hapësirë produktive',
        alt: 'Laptop dhe pajisje për hapësirën e punës',
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80'
      }
    ]
  },
  {
    title: 'Kopsht & gjelbërim',
    eyebrow: 'FRESKI DHE IDE PËR HAPËSIRËN E JASHTME',
    items: [
      {
        title: 'Vegla kopshti',
        note: 'Për kujdesin e bimëve',
        alt: 'Kujdes dhe punë në kopsht',
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80'
      },
      {
        title: 'Vazo & lule',
        note: 'Gjelbërim në shtëpi',
        alt: 'Vazo me bimë dekorative',
        image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=80'
      },
      {
        title: 'Kopsht i bukur',
        note: 'Detaje për ambientin',
        alt: 'Bimë dhe gjelbërim për ambientin e jashtëm',
        image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=700&q=80'
      }
    ]
  }
];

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
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [outgoingSceneIndex, setOutgoingSceneIndex] = useState(null);
  const [isSceneTransitioning, setIsSceneTransitioning] = useState(false);
  const activeSceneRef = useRef(0);
  const isSceneTransitioningRef = useRef(false);
  const transitionTimeout = useRef(null);

  const changeScene = useCallback((direction) => {
    if (isSceneTransitioningRef.current) return;
    const currentIndex = activeSceneRef.current;
    const nextIndex = (currentIndex + direction + HERO_SCENES.length) % HERO_SCENES.length;
    if (nextIndex === currentIndex) return;

    isSceneTransitioningRef.current = true;
    setIsSceneTransitioning(true);
    activeSceneRef.current = nextIndex;
    setOutgoingSceneIndex(currentIndex);
    setActiveSceneIndex(nextIndex);
    transitionTimeout.current = window.setTimeout(() => {
      setOutgoingSceneIndex(null);
      isSceneTransitioningRef.current = false;
      setIsSceneTransitioning(false);
    }, 1000);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => changeScene(1), 10_000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(transitionTimeout.current);
    };
  }, [changeScene]);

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

  const renderHeroScene = (sceneIndex, animationClass) => {
    const scene = HERO_SCENES[sceneIndex];
    return (
      <div
        className={`storefront-hero-scene ${animationClass}`}
        key={scene.title}
        aria-hidden={animationClass === 'is-exiting'}
        inert={animationClass === 'is-exiting'}
      >
        <div className="storefront-hero-scene-heading">
          <div>
            <span>{scene.eyebrow}</span>
            <h2>{scene.title}</h2>
          </div>
          <div className="storefront-hero-carousel-controls">
            <span>{String(sceneIndex + 1).padStart(2, '0')} / {String(HERO_SCENES.length).padStart(2, '0')}</span>
            <button type="button" onClick={() => changeScene(-1)} disabled={isSceneTransitioning} aria-label="Koleksioni paraprak">
              <ChevronLeft size={17} />
            </button>
            <button type="button" onClick={() => changeScene(1)} disabled={isSceneTransitioning} aria-label="Koleksioni tjetër">
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
        <div className="storefront-hero-scene-products">
          {scene.items.map((item) => (
              <div className="storefront-hero-scene-product" key={item.title}>
                <span className="storefront-hero-scene-image">
                  <img src={item.image} alt={item.alt} />
                  <span className="storefront-hero-scene-category">{item.note}</span>
                </span>
                <span className="storefront-hero-scene-product-info">
                  <strong>{item.title}</strong>
                  <small>Ide për çdo ditë</small>
                </span>
              </div>
            ))}
        </div>
        <div className="storefront-hero-scene-dots" aria-label="Zgjidh koleksionin">
          {HERO_SCENES.map((scene, index) => (
            <button
              type="button"
              key={scene.title}
              className={index === sceneIndex ? 'active' : ''}
              onClick={() => changeScene(index - sceneIndex)}
              disabled={isSceneTransitioning}
              aria-label={`Shfaq koleksionin: ${scene.title}`}
              aria-current={index === sceneIndex ? 'true' : undefined}
            />
          ))}
        </div>
      </div>
    );
  };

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

        <div className="storefront-hero-stage" role="group" aria-roledescription="carousel" aria-label="Koleksione produktesh">
          {outgoingSceneIndex !== null && renderHeroScene(outgoingSceneIndex, 'is-exiting')}
          {renderHeroScene(activeSceneIndex, 'is-current')}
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
