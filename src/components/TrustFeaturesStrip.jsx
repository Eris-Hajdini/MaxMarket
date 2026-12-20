import React from 'react';
import { BadgeCheck, PackageCheck, Truck } from 'lucide-react';

export default function TrustFeaturesStrip() {
  return (
    <section className="clean-trust-section">
      <div className="container">
        <div className="clean-trust-grid">
          <div className="clean-trust-item">
            <div className="trust-icon-wrap">
              <Truck size={26} strokeWidth={1.8} />
            </div>
            <div className="trust-text-wrap">
              <h4 className="trust-title">Dërgesë në Kosovë</h4>
              <p className="trust-desc">Porosit në internet nga kudo</p>
            </div>
          </div>

          <div className="clean-trust-divider" />

          <div className="clean-trust-item">
            <div className="trust-icon-wrap">
              <BadgeCheck size={26} strokeWidth={1.8} />
            </div>
            <div className="trust-text-wrap">
              <h4 className="trust-title">Pagesë gjatë pranimit</h4>
              <p className="trust-desc">Pa pagesë paraprake</p>
            </div>
          </div>

          <div className="clean-trust-divider" />

          <div className="clean-trust-item">
            <div className="trust-icon-wrap">
              <PackageCheck size={26} strokeWidth={1.8} />
            </div>
            <div className="trust-text-wrap">
              <h4 className="trust-title">Ndiq porosinë</h4>
              <p className="trust-desc">Kontrollo përditësimet në internet</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
