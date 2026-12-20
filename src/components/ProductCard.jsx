import React, { useState } from 'react';
import { Check, Heart, ShoppingBag, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ProductCard({
  product,
  categoryName,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView
}) {
  const [justAdded, setJustAdded] = useState(false);
  const currentPrice = Number(product.price);
  const previousPrice = Number(product.oldPrice);
  const hasDiscount = previousPrice > currentPrice;
  const isOutOfStock = Number(product.stock) <= 0;
  const discountPercent = hasDiscount
    ? product.discountBadge || `-${Math.round(((previousPrice - currentPrice) / previousPrice) * 100)}%`
    : null;

  const handleAddToCart = (event) => {
    event.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart({ ...product, price: currentPrice });
    setJustAdded(true);
    try {
      const bounds = event.currentTarget.getBoundingClientRect();
      confetti({
        particleCount: 18,
        spread: 48,
        origin: {
          x: (bounds.left + bounds.width / 2) / window.innerWidth,
          y: (bounds.top + bounds.height / 2) / window.innerHeight
        },
        colors: ['#244ce8', '#81a0ff', '#17243a']
      });
    } catch (error) {
      console.warn('Could not show the add-to-cart animation:', error);
    }
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const openQuickView = () => onQuickView?.(product);

  return (
    <article className="shop-product-card">
      <div className="shop-product-media">
        <button
          type="button"
          className="shop-product-image-button"
          onClick={openQuickView}
          aria-label={`Shiko ${product.name}`}
        >
          <img
            src={product.image}
            alt=""
            className="shop-product-image"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = '/mixzone-icon.png';
            }}
          />
        </button>
        {product.badge && <span className="shop-product-tag">{product.badge}</span>}
        {discountPercent && <span className="shop-product-discount">{discountPercent}</span>}
        {isOutOfStock && <span className="shop-product-stock-status">Jashtë stokut</span>}
        <button
          type="button"
          className={`shop-product-favorite ${isWishlisted ? 'active' : ''}`}
          onClick={() => onToggleWishlist(product)}
          aria-label={isWishlisted ? 'Hiq nga të ruajturat' : 'Ruaj produktin'}
          title={isWishlisted ? 'Hiq nga të ruajturat' : 'Ruaj produktin'}
        >
          <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="shop-product-details">
        <div className="shop-product-meta">
          <span className="shop-product-category">{categoryName || product.category || 'Shtëpia'}</span>
          {Number(product.rating) > 0 && (
            <span className="shop-product-rating" aria-label={`Vlerësimi ${product.rating} nga 5`}>
              <Star size={13} fill="currentColor" /> {Number(product.rating).toFixed(1)}
              {Number(product.reviews) > 0 && <small>({product.reviews})</small>}
            </span>
          )}
        </div>

        <h3 className="shop-product-name">
          <button type="button" onClick={openQuickView}>{product.name}</button>
        </h3>

        <div className="shop-product-purchase">
          <div className="shop-product-pricing">
            <strong>€{currentPrice.toFixed(2)}</strong>
            {hasDiscount && <del>€{previousPrice.toFixed(2)}</del>}
          </div>
          <button
            type="button"
            className={`shop-product-add ${justAdded ? 'added' : ''}`}
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label={isOutOfStock ? `${product.name}, jashtë stokut` : `Shto ${product.name} në shportë`}
          >
            {isOutOfStock ? 'Jashtë stokut' : justAdded ? <><Check size={16} /> U shtua</> : <><ShoppingBag size={16} /> Shto</>}
          </button>
        </div>
      </div>
    </article>
  );
}
