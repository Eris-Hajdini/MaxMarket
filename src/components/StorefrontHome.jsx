import React from 'react';
import { ArrowRight, ArrowUpRight, PackageCheck, ShoppingBag, Truck } from 'lucide-react';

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
          <div className="storefront-hero-eyebrow"><span className="storefront-eyebrow-dot" /> MIXZONE · JETESA MË E LEHTË</div>
          <h1 id="storefront-hero-title">Shfleto sipas<br /><span>kategorisë.</span></h1>
          <p>Zgjidh një kategori dhe gjej shpejt atë që të duhet.</p>
        </div>

        <aside className="storefront-hero-feature" aria-labelledby="storefront-order-title">
          <div className="storefront-feature-heading">
            <span className="storefront-feature-mark"><PackageCheck size={19} /></span>
            <span className="storefront-feature-eyebrow">SI FUNKSIONON MIXZONE</span>
          </div>
          <h2 id="storefront-order-title">Blerje e thjeshtë,<br /><span>nga shporta te dera.</span></h2>
          <p>Gjej të duhurat për shtëpinë dhe porosit pa komplikime.</p>

          <ol className="storefront-order-steps">
            <li>
              <span className="storefront-step-icon"><ShoppingBag size={17} /></span>
              <span><strong>Zgjidh çfarë të duhet</strong><small>Shfleto kategoritë e dyqanit</small></span>
              <span className="storefront-step-number">01</span>
            </li>
            <li>
              <span className="storefront-step-icon"><PackageCheck size={17} /></span>
              <span><strong>Porosit me lehtësi</strong><small>Plotëso porosinë online</small></span>
              <span className="storefront-step-number">02</span>
            </li>
            <li>
              <span className="storefront-step-icon"><Truck size={17} /></span>
              <span><strong>Pranoje te dera</strong><small>Paguaj gjatë pranimit</small></span>
              <span className="storefront-step-number">03</span>
            </li>
          </ol>

          <button
            type="button"
            className="storefront-feature-link"
            onClick={() => document.getElementById('store-categories')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Shfleto kategoritë <ArrowRight size={16} />
          </button>
        </aside>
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
