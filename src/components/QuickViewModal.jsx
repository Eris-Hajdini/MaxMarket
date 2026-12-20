import React, { useState } from 'react';
import { X, ShoppingBag, Heart, BadgeCheck, PackageCheck, Truck } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function QuickViewModal({ 
  product, 
  isOpen = true, 
  onClose, 
  onAddToCart, 
  isWishlisted, 
  onToggleWishlist,
  onOpenCart
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  if (!isOpen || !product) return null;

  const hasDiscount = Number(product.oldPrice) > Number(product.price);
  const displayPrice = Number(product.price);
  const oldPrice = hasDiscount ? Number(product.oldPrice) : null;
  const discountBadge = hasDiscount
    ? (product.discountBadge || `-${Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%`)
    : null;
  const stock = Number(product.stock) || 0;
  const isOutOfStock = stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart({ ...product, price: displayPrice, quantity });
    setAdded(true);
    try {
      confetti({ particleCount: 35, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}

    // Open cart drawer after brief feedback so customer sees the item added to the bucket
    setTimeout(() => {
      setAdded(false);
      onClose();
      if (onOpenCart) onOpenCart();
    }, 800);
  };

  return (
    <div className="quickview-backdrop" onClick={onClose}>
      <div className="quickview-modal" onClick={(e) => e.stopPropagation()}>
        <button className="qv-close-btn" onClick={onClose}>
          <X size={22} />
        </button>

        <div className="qv-grid">
          <div className="qv-image-side">
            <img src={product.image} alt={product.name} className="qv-main-img" />
            {discountBadge ? (
              <span className="qv-badge">{discountBadge}</span>
            ) : product.badge ? (
              <span className="qv-badge">{product.badge}</span>
            ) : null}
          </div>

          <div className="qv-details-side">
            <h2 className="qv-title">{product.name}</h2>

            <div className="qv-pricing">
              <span className="qv-current-price">€{displayPrice.toFixed(2)}</span>
              {oldPrice && (
                <span className="qv-old-price">€{oldPrice.toFixed(2)}</span>
              )}
            </div>

            <p className="qv-description">{product.description}</p>

            <div className="qv-actions-row">
              <div className="qv-qty-picker">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(Math.min(stock, quantity + 1))} disabled={quantity >= stock}>+</button>
              </div>

              <button className={`qv-add-btn ${added ? 'added' : ''}`} onClick={handleAdd} disabled={isOutOfStock}>
                <ShoppingBag size={18} />
                <span>{isOutOfStock ? 'Jashtë stokut' : added ? 'U shtua në shportë!' : 'Shto në Shportë'}</span>
              </button>

              <button 
                className={`qv-heart-btn ${isWishlisted ? 'active' : ''}`}
                onClick={() => onToggleWishlist(product)}
                title="Shto në dëshirat"
              >
                <Heart size={20} fill={isWishlisted ? "#e53935" : "none"} color={isWishlisted ? "#e53935" : "currentColor"} />
              </button>
            </div>

            <div className="qv-perks-box">
              <div className="qv-perk-item">
                <Truck size={18} />
                <span>Dërgesë në gjithë Kosovën</span>
              </div>
              <div className="qv-perk-item">
                <BadgeCheck size={18} />
                <span>Pagesë gjatë pranimit të porosisë</span>
              </div>
              <div className="qv-perk-item">
                <PackageCheck size={18} />
                <span>Shiko përditësimet e porosisë në internet</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
