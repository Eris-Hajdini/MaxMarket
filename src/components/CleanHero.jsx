import React, { useState, useEffect } from 'react';
import { ArrowRight, Truck, ShieldCheck, Headphones } from 'lucide-react';

export default function CleanHero({
  onShopNow,
  settings: rawSettings = {},
  products: rawProducts = [],
  onQuickView,
}) {
  const settings = rawSettings || {};
  const products = Array.isArray(rawProducts) ? rawProducts : [];
  const heroProducts = products.slice(0, 3);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const heroTitle = settings.heroTitle !== undefined
    ? settings.heroTitle
    : 'Gjithçka\nthelbësore për\nnjë shtëpi';
  const heroHighlight = settings.heroHighlight !== undefined
    ? settings.heroHighlight
    : 'me stil';
  const heroSubtitle = settings.heroSubtitle !== undefined
    ? settings.heroSubtitle
    : 'Cilësi e lartë. Praktike. Çmime të volitshme për çdo ditë në shtëpinë tuaj.';
  const heroBtn1 = settings.heroBtn1 !== undefined
    ? settings.heroBtn1
    : 'Bli tani';

  useEffect(() => {
    if (isPaused || heroProducts.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroProducts.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [isPaused, heroProducts.length]);

  useEffect(() => {
    if (currentIndex >= heroProducts.length && heroProducts.length > 0) {
      setCurrentIndex(0);
    }
  }, [heroProducts.length, currentIndex]);

  return (
    <section className="mz-hero">
      {/* Static warm soft-peach background shape */}
      <div className="mz-hero-soft-bg" aria-hidden="true" />

      <div className="mz-hero-inner">
        {/* Static Left Column: Headline, Subtitle & Orange Pill CTA */}
        <div className="mz-hero-left">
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
            <button className="mz-hero-btn mz-hero-cta-orange" onClick={onShopNow}>
              <span>{heroBtn1}</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* Right Column: Frameless Product-Only Transition (10s interval) */}
        <div
          className="mz-hero-right"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="mz-hero-slider-wrap">
            <div className="mz-hero-slider-stage mz-hero-slider-frameless">
              {heroProducts.map((product, idx) => (
                <img
                  key={product.id}
                  src={product.image}
                  alt={product.name}
                  onClick={() => onQuickView && onQuickView(product)}
                  className={`mz-hero-slide-img mz-hero-product-only ${idx === currentIndex ? 'is-active' : ''}`}
                  style={{ cursor: onQuickView ? 'pointer' : 'default' }}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              ))}
            </div>

            {heroProducts.length > 1 && (
              <div className="mz-hero-dots" role="tablist" aria-label="Zgjedh produktin">
                {heroProducts.map((product, idx) => (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === currentIndex}
                    aria-label={product.name}
                    className={`mz-hero-dot ${idx === currentIndex ? 'active' : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Benefits Strip */}
      <div className="mz-hero-benefits">
        <div className="mz-benefit-item">
          <Truck size={18} strokeWidth={1.8} />
          <span>Transport i shpejtë</span>
        </div>
        <div className="mz-benefit-sep" aria-hidden="true" />
        <div className="mz-benefit-item">
          <ShieldCheck size={18} strokeWidth={1.8} />
          <span>Pagesë e sigurt</span>
        </div>
        <div className="mz-benefit-sep" aria-hidden="true" />
        <div className="mz-benefit-item">
          <Headphones size={18} strokeWidth={1.8} />
          <span>Mbështetje për klientët</span>
        </div>
      </div>
    </section>
  );
}
