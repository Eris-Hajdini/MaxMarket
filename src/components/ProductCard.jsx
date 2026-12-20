import React, { useState } from 'react';
import { Heart, ShoppingBag, Check, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView
}) {
  const [justAdded, setJustAdded] = useState(false);

  const hasDiscount = Number(product.oldPrice) > Number(product.price);
  const displayPrice = Number(product.price);
  const oldPrice = hasDiscount ? Number(product.oldPrice) : null;
  const discountPercent = hasDiscount
    ? (product.discountBadge || `-${Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%`)
    : null;
  const isOutOfStock = Number(product.stock) <= 0;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart({
      ...product,
      price: displayPrice
    });
    setJustAdded(true);
    try {
      const rect = e.target.getBoundingClientRect();
      confetti({
        particleCount: 22,
        spread: 55,
        origin: { x: (rect.left + rect.width / 2) / window.innerWidth, y: (rect.top + rect.height / 2) / window.innerHeight },
        colors: ['#111827', '#f59e0b', '#ea580c']
      });
    } catch (error) {
      console.warn('Could not show the add-to-cart animation:', error);
    }
    setTimeout(() => setJustAdded(false), 1600);
  };

  const openQuickView = () => onQuickView?.(product);

  return (
    <article className="mz-product-card">
      <div className="mz-pcard-img-wrap">
        <button
          type="button"
          className="mz-pcard-image-button"
          onClick={openQuickView}
          aria-label={`Shiko ${product.name}`}
        >
          <img src={product.image} alt="" className="mz-pcard-img" loading="lazy" />
        </button>

        {isOutOfStock && <span className={`mz-pcard-badge mz-out-of-stock ${discountPercent ? 'has-discount' : ''}`}>Jashtë stokut</span>}
        {discountPercent && (
          <span className="mz-pcard-badge">{discountPercent}</span>
        )}

        <button
          type="button"
          className={`mz-pcard-heart ${isWishlisted ? 'active' : ''}`}
          onClick={e => { e.stopPropagation(); onToggleWishlist(product); }}
          aria-label={isWishlisted ? 'Hiq nga dëshirat' : 'Shto në dëshirat'}
          title={isWishlisted ? 'Hiq nga dëshirat' : 'Shto në dëshirat'}
        >
          <Heart size={16} fill={isWishlisted ? '#e53935' : 'none'} color={isWishlisted ? '#e53935' : '#888'} />
        </button>
      </div>

      <div className="mz-pcard-info">
        <div className="mz-pcard-meta">
          <span>{product.badge || product.category || 'Shtëpia'}</span>
          {Number(product.rating) > 0 && (
            <span className="mz-pcard-rating" aria-label={`Vlerësimi ${product.rating} nga 5`}>
              <Star size={12} fill="currentColor" /> {Number(product.rating).toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="mz-pcard-name" title={product.name}>
          <button type="button" className="mz-pcard-name-button" onClick={openQuickView}>
            {product.name}
          </button>
        </h3>

        <div className="mz-pcard-bottom-row">
          <div className="mz-pcard-price-stars">
            <div className="mz-pcard-price-row">
              <span className="mz-pcard-price">€{displayPrice.toFixed(2)}</span>
              {oldPrice && (
                <span className="mz-pcard-old-price">€{oldPrice.toFixed(2)}</span>
              )}
            </div>

          </div>

          <button
            type="button"
            className={`mz-pcard-cart-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? (
              'Jashtë stokut'
            ) : justAdded ? (
              <><Check size={14} /> U shtua</>
            ) : (
              <><ShoppingBag size={14} /> Shto në shportë</>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
