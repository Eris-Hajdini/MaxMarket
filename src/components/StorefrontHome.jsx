import React from 'react';
import { ArrowRight, ArrowUpRight, PackageCheck, ShieldCheck, Sparkles, Truck, Utensils } from 'lucide-react';

const CATEGORY_IMAGES = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
  storage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80',
  dining: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  home: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
};

export default function StorefrontHome({ products = [], categories = [], onSelectCategory }) {
  const visibleCategories = categories.filter((category) => category.id !== 'all' && category.id !== 'offers');

  return (
    <div className="storefront-home">
      <section className="storefront-hero" aria-labelledby="storefront-hero-title">
        <div className="storefront-hero-copy">
          <div className="storefront-hero-eyebrow"><span className="storefront-eyebrow-dot" /> MIXZONE · IDE TË DOBISHME PËR ÇDO DITË</div>
          <h1 id="storefront-hero-title">Më pak kërkim.<br /><span>Më shumë zgjidhje.</span></h1>
          <p>Nga kuzhina te organizimi i shtëpisë, gjeni gjëra të zgjedhura për përditshmëri më të lehtë. Porositni online dhe paguani kur porosia të mbërrijë.</p>
          <div className="storefront-hero-actions">
            <button type="button" className="storefront-button storefront-button-primary" onClick={() => onSelectCategory?.('all')}>
              Shfleto produktet <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="storefront-button storefront-button-quiet"
              onClick={() => document.getElementById('store-categories')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Zbulo kategoritë
            </button>
          </div>
          <div className="storefront-hero-assurance" aria-label="Përfitimet e porosisë">
            <span><Truck size={15} /> Dërgesë në gjithë Kosovën</span>
            <i aria-hidden="true" />
            <span><ShieldCheck size={15} /> Pagesë gjatë pranimit</span>
          </div>
        </div>

        <div className="storefront-hero-visual">
          <div className="storefront-hero-signature" role="img" aria-label="MixZone: pak gjëra, shumë zgjidhje">
            <span className="storefront-signature-kicker">GJËRA TË ZGJEDHURA · PËR JETËN E PËRDITSHME</span>
            <span className="storefront-signature-stamp" aria-hidden="true">MZ</span>
            <div className="storefront-signature-wordmark" aria-hidden="true">
              <span className="storefront-signature-mix">MI<span>X</span></span>
              <span className="storefront-signature-zone">ZONE<span>.</span></span>
            </div>
            <span className="storefront-signature-tagline">Pak gjëra. Shumë zgjidhje.</span>
            <div className="storefront-signature-categories" aria-hidden="true">
              <span><Utensils size={15} />KUZHINË</span>
              <span><PackageCheck size={15} />ORGANIZIM</span>
              <span><Sparkles size={15} />PËRDITSHMËRI</span>
            </div>
          </div>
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
