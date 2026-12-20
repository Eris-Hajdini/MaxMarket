import React from 'react';
import { ArrowRight, Truck, ShieldCheck, Headphones } from 'lucide-react';

export default function CleanHero({ onShopNow, settings: rawSettings = {}, products: rawProducts = [] }) {
  const settings = rawSettings || {};
  const products = Array.isArray(rawProducts) ? rawProducts : [];
  const heroPhoto = settings.heroImage || products[0]?.image || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85';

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

  return (
    <section className="mz-hero mz-editorial-hero">
      <div className="mz-hero-soft-bg" aria-hidden="true" />

      <div className="mz-hero-inner">
        <div className="mz-hero-left">
          <div className="mz-hero-eyebrow">
            <span className="mz-hero-eyebrow-mark" aria-hidden="true" />
            {settings.heroBadge || 'Gjithçka për një shtëpi që ju ngjan'}
          </div>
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
          <div className="mz-hero-note">
            <span className="mz-hero-note-icon"><ShieldCheck size={17} /></span>
            <span>Artikuj të përzgjedhur me kujdes <strong>për jetën e përditshme</strong></span>
          </div>
        </div>

        <div className="mz-hero-right">
          <div className="mz-hero-visual">
            <div className="mz-hero-slider-wrap">
              <div className="mz-hero-slider-stage mz-hero-slider-frameless">
                <img
                  src={heroPhoto}
                  alt="MixZone produkte shtëpiake"
                  className="mz-hero-slide-img mz-hero-product-only is-active"
                  loading="eager"
                />
              </div>
            </div>
            <div className="mz-hero-image-caption">
              <span className="mz-hero-image-caption-icon"><Truck size={18} /></span>
              <span>
                <strong>Dërgesë në gjithë Kosovën</strong>
                <small>Porosit lehtë, nga komoditeti i shtëpisë</small>
              </span>
            </div>
          </div>
        </div>
      </div>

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
