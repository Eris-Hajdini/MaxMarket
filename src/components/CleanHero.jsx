import React, { useState, useEffect } from 'react';
import { ArrowRight, Truck, ShieldCheck, Headphones } from 'lucide-react';

const HERO_SLIDES = [
  '/hero/photo1.png',
  '/hero/photo2.png',
  '/hero/photo3.png',
];

export default function CleanHero({ onShopNow, settings: rawSettings = {} }) {
  const settings = rawSettings || {};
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
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section className="mz-hero">
      {/* Subtle warm soft-peach background shape */}
      <div className="mz-hero-soft-bg" aria-hidden="true" />

      <div className="mz-hero-inner">
        {/* Left Column: Headline, Subtitle & Orange Pill CTA */}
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

        {/* Right Column: 3-Photo Automatic Product Slider (10s interval) */}
        <div
          className="mz-hero-right"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="mz-hero-slider-wrap">
            <div className="mz-hero-slider-stage">
              {HERO_SLIDES.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={`MixZone produktet ${idx + 1}`}
                  className={`mz-hero-slide-img ${idx === currentIndex ? 'is-active' : ''}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              ))}
            </div>

            {/* 3 Small Indicators */}
            <div className="mz-hero-dots" role="tablist" aria-label="Zgjedh foton e produktit">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === currentIndex}
                  aria-label={`Foto ${idx + 1}`}
                  className={`mz-hero-dot ${idx === currentIndex ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                />
              ))}
            </div>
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
