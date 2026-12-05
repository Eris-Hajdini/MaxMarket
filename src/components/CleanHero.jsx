import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CleanHero({ onShopNow, onViewOffers, settings = {} }) {
  const heroBadge = settings.heroBadge !== undefined ? settings.heroBadge : 'Koleksioni i Ri 2026 • MixZone';
  const heroTitle = settings.heroTitle !== undefined ? settings.heroTitle : 'Gjithçka thelbësore\npër një shtëpi';
  const heroHighlight = settings.heroHighlight !== undefined ? settings.heroHighlight : 'me stil';
  const heroSubtitle = settings.heroSubtitle !== undefined ? settings.heroSubtitle : 'Cilësi e lartë. Praktike. Çmime të volitshme për çdo ditë në shtëpinë tuaj.';
  const heroBtn1 = settings.heroBtn1 !== undefined ? settings.heroBtn1 : 'Eksploro koleksionin';
  const heroBtn2 = settings.heroBtn2 !== undefined ? settings.heroBtn2 : 'Shiko ofertat';
  const heroImage = settings.heroImage || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85';

  // Floating tags on top-left and bottom-right of the hero photo
  // If user clears the text (empty string), remove the badge completely!
  const badgeTopTitle = settings.badgeTopTitle !== undefined ? settings.badgeTopTitle : 'Dizajn Modern';
  const badgeTopSubtitle = settings.badgeTopSubtitle !== undefined ? settings.badgeTopSubtitle : 'Elegancë & komoditet';
  const badgeTopEmoji = settings.badgeTopEmoji !== undefined ? settings.badgeTopEmoji : '✨';
  const hasTopBadge = Boolean(badgeTopTitle && badgeTopTitle.trim());

  const badgeBottomTitle = settings.badgeBottomTitle !== undefined ? settings.badgeBottomTitle : '4.9 / 5 Vlerësim';
  const badgeBottomSubtitle = settings.badgeBottomSubtitle !== undefined ? settings.badgeBottomSubtitle : 'Nga blerësit tanë';
  const badgeBottomEmoji = settings.badgeBottomEmoji !== undefined ? settings.badgeBottomEmoji : '⭐️';
  const hasBottomBadge = Boolean(badgeBottomTitle && badgeBottomTitle.trim());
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

        {/* Right Column: Clean Framed Photo */}
        <div className="mz-hero-right">
          <div className="mz-hero-image-stage">
            <div className="mz-image-frame">
              <img
                src={heroImage}
                alt="Ambient modern dhe komod për shtëpi me stil"
                className="mz-hero-img"
                loading="eager"
              />
            </div>

            {/* 2D Floating Badge 1 (Top Left) - Rendered only if title is provided */}
            {hasTopBadge && (
              <div className="mz-floating-tag tag-top">
                {badgeTopEmoji && <span className="floating-tag-emoji">{badgeTopEmoji}</span>}
                <div className="floating-tag-text">
                  <strong>{badgeTopTitle}</strong>
                  {badgeTopSubtitle && <small>{badgeTopSubtitle}</small>}
                </div>
              </div>
            )}

            {/* 2D Floating Badge 2 (Bottom Right) - Rendered only if title is provided */}
            {hasBottomBadge && (
              <div className="mz-floating-tag tag-bottom">
                {badgeBottomEmoji && <span className="floating-tag-emoji">{badgeBottomEmoji}</span>}
                <div className="floating-tag-text">
                  <strong>{badgeBottomTitle}</strong>
                  {badgeBottomSubtitle && <small>{badgeBottomSubtitle}</small>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
