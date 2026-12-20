import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

const CATEGORY_IMAGES = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
  storage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80',
  dining: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  home: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
};

function getHeroScenes(products) {
  const carouselProducts = [...products]
    .filter((product) => product.name && product.image)
    .sort((a, b) => Number(Number(b.stock) > 0) - Number(Number(a.stock) > 0) ||
      Number(b.rating || 0) - Number(a.rating || 0) ||
      Number(b.reviews || 0) - Number(a.reviews || 0));

  const sceneItems = [];
  for (let index = 0; index < carouselProducts.length; index += 3) {
    sceneItems.push(carouselProducts.slice(index, index + 3));
  }

  if (sceneItems.length === 0) sceneItems.push([]);
  return sceneItems.map((items) => ({
    title: 'Zgjedhje nga dyqani',
    eyebrow: 'PRODUKTE NGA KATALOGU MIXZONE',
    items
  }));
}

export default function StorefrontHome({ products = [], categories = [], onSelectCategory, onQuickView }) {
  const heroScenes = getHeroScenes(products);
  const sceneCount = heroScenes.length;
  const visibleCategories = categories.filter((category) => category.id !== 'all' && category.id !== 'offers');
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [outgoingSceneIndex, setOutgoingSceneIndex] = useState(null);
  const [isSceneTransitioning, setIsSceneTransitioning] = useState(false);
  const activeSceneRef = useRef(0);
  const isSceneTransitioningRef = useRef(false);
  const transitionTimeout = useRef(null);

  const changeScene = useCallback((direction) => {
    if (isSceneTransitioningRef.current) return;
    const currentIndex = activeSceneRef.current;
    const nextIndex = (currentIndex + direction + sceneCount) % sceneCount;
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
  }, [sceneCount]);

  useEffect(() => {
    const interval = window.setInterval(() => changeScene(1), 10_000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(transitionTimeout.current);
    };
  }, [changeScene]);

  const renderHeroScene = (sceneIndex, animationClass) => {
    const scene = heroScenes[sceneIndex];
    return (
      <div
        className={`storefront-hero-scene ${animationClass}`}
        key={sceneIndex}
        aria-hidden={animationClass === 'is-exiting'}
        inert={animationClass === 'is-exiting'}
      >
        <div className="storefront-hero-scene-heading">
          <div>
            <span>{scene.eyebrow}</span>
            <h2>{scene.title}</h2>
          </div>
          <div className="storefront-hero-carousel-controls">
            <span>{String(sceneIndex + 1).padStart(2, '0')} / {String(sceneCount).padStart(2, '0')}</span>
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
            <button
              type="button"
              className="storefront-hero-scene-product"
              key={item.id}
              onClick={() => onQuickView?.(item)}
              aria-label={`Shiko produktin: ${item.name}`}
            >
              <span className="storefront-hero-scene-image">
                <img
                  src={item.image}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = '/mixzone-icon.png';
                  }}
                />
              </span>
              <span className="storefront-hero-scene-product-info">
                <strong>{item.name}</strong>
              </span>
            </button>
          ))}
          {scene.items.length === 0 && <p className="storefront-hero-scene-empty">Produktet do të shfaqen së shpejti.</p>}
        </div>
        <div className="storefront-hero-scene-dots" aria-label="Zgjidh koleksionin">
          {heroScenes.map((_, index) => (
            <button
              type="button"
              key={index}
              className={index === sceneIndex ? 'active' : ''}
              onClick={() => changeScene(index - sceneIndex)}
              disabled={isSceneTransitioning}
              aria-label={`Shfaq koleksionin ${index + 1}`}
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
          <h1 id="storefront-hero-title">Shfleto sipas<br /><span>kategorisë.</span></h1>
          <p>Zgjidh një kategori dhe gjej shpejt atë që të duhet.</p>
        </div>

        <div className="storefront-hero-stage" role="group" aria-roledescription="carousel" aria-label="Koleksione produktesh">
          {outgoingSceneIndex !== null && outgoingSceneIndex < sceneCount && renderHeroScene(outgoingSceneIndex, 'is-exiting')}
          {renderHeroScene(activeSceneIndex % sceneCount, 'is-current')}
        </div>
      </section>

      <section className="storefront-section storefront-categories" id="store-categories">
        <div className="storefront-section-heading">
          <div>
            <span className="storefront-kicker">GJENI VENDIN TUAJ TË FILLIMIT</span>
            <h2>Kategoritë e dyqanit</h2>
          </div>
        </div>
        <div className="storefront-category-grid">
          {visibleCategories.map((category, index) => {
            const count = products.filter((product) => String(product.category) === String(category.id)).length;
            return (
              <button
                type="button"
                className="storefront-category-card"
                key={category.id}
                onClick={() => onSelectCategory?.(category.id)}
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
    </div>
  );
}
