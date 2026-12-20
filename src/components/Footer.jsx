import React from 'react';
import { ArrowUpRight, BadgeCheck, Clock3, Headphones, MapPin, PackageCheck, Phone, Truck } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer({
  siteSettings = {},
  onShowAll,
  onShowOffers,
  onTrackOrders
}) {
  const phone = siteSettings.contactPhone || '';
  const email = siteSettings.contactEmail || '';
  const address = siteSettings.contactAddress || 'Prishtinë, Kosovë';
  const hours = siteSettings.contactHours || '';
  const brandDescription = siteSettings.contactBrandDesc ||
    'Produkte të dobishme për një shtëpi më të organizuar dhe më të rehatshme.';

  return (
    <footer className="store-footer" id="footer-section">
      <div className="store-footer-benefits">
        <div><Truck size={19} /><span>Dërgesë në Kosovë</span></div>
        <div><BadgeCheck size={19} /><span>Pagesë gjatë pranimit</span></div>
        <div><PackageCheck size={19} /><span>Gjurmo porosinë</span></div>
      </div>

      <div className="store-footer-main">
        <div className="store-footer-brand">
          <BrandLogo size={34} />
          <p>{brandDescription}</p>
        </div>

        <div className="store-footer-column">
          <h2>Dyqani</h2>
          <button type="button" onClick={onShowAll}>Të gjitha produktet <ArrowUpRight size={14} /></button>
          <button type="button" onClick={onShowOffers}>Ofertat <ArrowUpRight size={14} /></button>
          <button type="button" onClick={onTrackOrders}>Ndiq porosinë <ArrowUpRight size={14} /></button>
        </div>

        <div className="store-footer-column store-footer-contact">
          <h2>Na kontaktoni</h2>
          {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><Phone size={15} />{phone}</a>}
          {email && <a href={`mailto:${email}`}><Headphones size={15} />{email}</a>}
          {address && <span><MapPin size={15} />{address}</span>}
          {hours && <span><Clock3 size={15} />{hours}</span>}
        </div>
      </div>

      <div className="store-footer-bottom">
        <span>© MixZone. Të gjitha të drejtat e rezervuara.</span>
        <span>Projektuar për shtëpinë dhe përditshmërinë tuaj.</span>
      </div>
    </footer>
  );
}
