import React, { useRef } from 'react';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Flame } from 'lucide-react';

export default function CleanHero({
  onShopNow,
  onViewOffers,
  settings: rawSettings = {},
  products: rawProducts = [],
  onQuickView,
  currentUser = null,
}) {
  const settings = rawSettings || {};
  const products = Array.isArray(rawProducts) ? rawProducts : [];
  const carouselRef = useRef(null);

  const heroBadge = settings.heroBadge !== undefined ? settings.heroBadge : 'Koleksioni i Ri 2026 • MixZone';
  const heroTitle = settings.heroTitle !== undefined ? settings.heroTitle : 'Gjithçka thelbësore\npër një shtëpi';
  const heroHighlight = settings.heroHighlight !== undefined ? settings.heroHighlight : 'me stil';
  const heroSubtitle = settings.heroSubtitle !== undefined ? settings.heroSubtitle : 'Cilësi e lartë. Praktike. Çmime të volitshme për çdo ditë në shtëpinë tuaj.';
  const heroBtn1 = settings.heroBtn1 !== undefined ? settings.heroBtn1 : 'Eksploro koleksionin';
  const heroBtn2 = settings.heroBtn2 !== undefined ? settings.heroBtn2 : 'Shiko ofertat';

  // Pick admin-selected featured products if set, otherwise top-selling products
  const featuredIds = Array.isArray(settings.featuredProductIds) ? settings.featuredProductIds : [];
  const carouselProducts = featuredIds.length > 0
    ? featuredIds
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .filter(Boolean)
    : [...products]
        .sort((a, b) => (b.reviews || 0) - (a.reviews || 0))
        .slice(0, 6);

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const amount = direction === 'left' ? -240 : 240;
    carouselRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section className="mz-hero">
      <div className="mz-hero-inner">
        {/* Left Column: Typography, Badge & Action Buttons */}
        <div className="mz-hero-left">
          {heroBadge && heroBadge.trim() && (
            <div className="mz-hero-pill-badge">
              <Sparkles size={14} className="pill-badge-icon" />
              <span>{heroBadge}</span>
            </div>
          )}

          <h1 className="mz-hero-title">
            {heroTitle.split('\n').map((line, idx) => (
              <React.Fragment key={idx}>
                {line}
                {idx < heroTitle.split('\n').length - 1 && <br />}
              </React.Fragment>
            ))}{' '}
            {heroHighlight && <span className="mz-title-highlight">{heroHighlight}</span>}
          </h1>

          <p className="mz-hero-subtitle">
            {heroSubtitle}
          </p>

          <div className="mz-hero-actions-row">
            <button className="mz-hero-btn mz-hero-primary" onClick={onShopNow}>
              <span>{heroBtn1}</span>
              <ArrowRight size={17} />
            </button>

            <button className="mz-hero-btn mz-hero-secondary" onClick={onViewOffers}>
              <span>{heroBtn2}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Swipeable Top Sales Products Carousel */}
        <div className="mz-hero-right" style={{ minWidth: 0, width: '100%' }}>
          <div style={{
            width: '100%',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '14px',
            padding: '14px 16px',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.92rem', color: '#111827' }}>
                <Flame size={16} color="#ea580c" />
                <span>Produktet më të shitura</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  aria-label="Majtas"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#111827',
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  aria-label="Djathtas"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#111827',
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {carouselProducts.length === 0 ? (
              <div style={{ padding: '32px 12px', textAlign: 'center', color: '#6b7280', fontSize: '0.88rem' }}>
                Nuk ka produkte të zgjedhura ende.
              </div>
            ) : (
              <div
                ref={carouselRef}
                style={{
                  display: 'flex',
                  gap: '12px',
                  overflowX: 'auto',
                  scrollSnapType: 'x mandatory',
                  paddingBottom: '4px',
                  scrollbarWidth: 'thin',
                }}
              >
                {carouselProducts.map((product) => {
                  const showDiscount = Boolean(currentUser && product.oldPrice && product.oldPrice > product.price);
                  return (
                    <div
                      key={product.id}
                      onClick={() => onQuickView && onQuickView(product)}
                      style={{
                        flex: '0 0 170px',
                        scrollSnapAlign: 'start',
                        border: '1px solid #e5e7eb',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        background: '#ffffff',
                        cursor: onQuickView ? 'pointer' : 'default',
                        transition: 'border-color 0.15s',
                      }}
                    >
                      <div style={{ position: 'relative', aspectRatio: '4/3', background: '#f3f4f6' }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          loading="lazy"
                        />
                        {showDiscount && (
                          <span style={{
                            position: 'absolute',
                            top: '6px',
                            left: '6px',
                            background: '#ea580c',
                            color: '#ffffff',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 6px',
                            borderRadius: '6px',
                          }}>
                            Zbritje
                          </span>
                        )}
                      </div>
                      <div style={{ padding: '8px 10px' }}>
                        <div style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: '#111827',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          marginBottom: '4px',
                        }}>
                          {product.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827' }}>
                            €{Number(product.price || 0).toFixed(2)}
                          </span>
                          {showDiscount && (
                            <span style={{ fontSize: '0.75rem', color: '#9ca3af', textDecoration: 'line-through' }}>
                              €{Number(product.oldPrice).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
