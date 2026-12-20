import React, { useState } from 'react';
import { X, CheckCircle, Package, ArrowRight, LockKeyhole, Truck } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CheckoutModal({ isOpen = true, onClose, cart, currentUser, onOrderPlaced, onViewMyOrders }) {
  const [name, setName] = useState(() => currentUser?.role !== 'admin' ? currentUser?.name || '' : '');
  const [surname, setSurname] = useState(() => currentUser?.role !== 'admin' ? currentUser?.surname || '' : '');
  const [email, setEmail] = useState(() => currentUser?.role !== 'admin' ? currentUser?.email || '' : '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Prishtinë');
  const [otherCity, setOtherCity] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 30 ? 0 : 2.5;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !surname.trim() || !email.trim() || !phone.trim() || !address.trim() || (city === 'Tjetër' && !otherCity.trim())) {
      setSubmitError('Ju lutem plotësoni saktë të gjitha fushat e kërkuara.');
      return;
    }

    const orderData = {
      name: name.trim(),
      surname: surname.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city === 'Tjetër' ? otherCity.trim() : city,
      items: [...cart],
      paymentMethod: 'cod'
    };

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const savedOrder = await onOrderPlaced(orderData);
      setCreatedOrder(savedOrder);
      setIsSuccess(true);
      try {
        confetti({
          particleCount: 80,
          spread: 90,
          origin: { y: 0.5 }
        });
      } catch (animationError) {
        console.warn('Order was saved, but the confirmation animation failed:', animationError);
      }
    } catch (error) {
      setSubmitError(error.message || 'Porosia nuk mund të ruhej. Kontrolloni stokun dhe provoni përsëri.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnToWebsite = () => {
    if (isSubmitting) return;
    setIsSuccess(false);
    onClose();
  };

  const handleGoToMyOrders = () => {
    setIsSuccess(false);
    onClose();
    if (onViewMyOrders) {
      onViewMyOrders();
    }
  };

  return (
    <div className="checkout-backdrop" onClick={handleReturnToWebsite}>
      <div className="checkout-modal-card" role="dialog" aria-modal="true" aria-labelledby="checkout-dialog-title" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={handleReturnToWebsite} disabled={isSubmitting} aria-label="Mbyll porosinë">
          <X size={20} />
        </button>

        {isSuccess ? (
          <div className="checkout-success-box">
            <div className="success-anim-icon">
              <CheckCircle size={42} />
            </div>
            <span className="checkout-success-eyebrow">POROSIA U KONFIRMUA</span>
            <h2 id="checkout-dialog-title">Faleminderit, {name}!</h2>
            <p className="success-sub">
              Porosia juaj u ruajt me sukses. Këtu janë të dhënat për ta gjurmuar dhe për ta pranuar.
            </p>

            <div className="success-details-summary">
              <div className="summary-line">
                <span>Numri i porosisë</span>
                <strong className="success-order-code">{createdOrder?.orderId || '—'}</strong>
              </div>
              <div className="summary-line">
                <span>Totali për pagesë</span>
                <strong>€{Number(createdOrder?.total ?? total).toFixed(2)}</strong>
              </div>
              <div className="summary-line">
                <span>Mënyra e pagesës</span>
                <strong>Para në dorë gjatë pranimit</strong>
              </div>
            </div>

            <div className="checkout-success-next-step">
              <Package size={18} />
              <span>Mbajeni numrin e porosisë dhe telefonin. Mund t'i përdorni për ta ndjekur statusin e dërgesës.</span>
            </div>

            <div className="success-actions-row">
              <button type="button" className="view-my-order-btn" onClick={handleGoToMyOrders}>
                <Package size={17} />
                <span>Ndiq porosinë</span>
              </button>
              <button type="button" className="done-btn" onClick={handleReturnToWebsite}>
                Kthehu në Dyqan
              </button>
            </div>
          </div>
        ) : (
          <div className="checkout-form-container">
            <div className="checkout-header">
              <span className="checkout-pill"><LockKeyhole size={14} /> PËRFUNDIM I SIGURT</span>
              <h2 id="checkout-dialog-title">Plotëso porosinë</h2>
              <p>Shkruani të dhënat e kontaktit dhe adresën e dorëzimit.</p>
            </div>

            <div className="checkout-grid-layout">
              <form onSubmit={handleSubmit} className="checkout-form">
                {submitError && <div className="clean-auth-alert error" role="alert" aria-live="polite">{submitError}</div>}
                <div className="checkout-form-section-title"><span>01</span> Të dhënat e kontaktit</div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="checkout-name">Emri *</label>
                    <input
                      id="checkout-name"
                      type="text"
                      placeholder="Emri"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="checkout-surname">Mbiemri *</label>
                    <input
                      id="checkout-surname"
                      type="text"
                      placeholder="Mbiemri"
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      autoComplete="family-name"
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="checkout-email">Email *</label>
                    <input
                      id="checkout-email"
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="checkout-phone">Numri i telefonit *</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      placeholder="Numri i telefonit"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="checkout-form-section-title"><span>02</span> Adresa e dorëzimit</div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="checkout-city">Qyteti *</label>
                    <select id="checkout-city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" required>
                      <option value="Prishtinë">Prishtinë</option>
                      <option value="Prizren">Prizren</option>
                      <option value="Pejë">Pejë</option>
                      <option value="Gjakovë">Gjakovë</option>
                      <option value="Ferizaj">Ferizaj</option>
                      <option value="Gjilan">Gjilan</option>
                      <option value="Mitrovicë">Mitrovicë</option>
                      <option value="Tjetër">Qytet tjetër</option>
                    </select>
                  </div>
                </div>

                {city === 'Tjetër' && (
                  <div className="form-group">
                    <label htmlFor="checkout-other-city">Emri i qytetit *</label>
                    <input
                      id="checkout-other-city"
                      type="text"
                      value={otherCity}
                      onChange={(event) => setOtherCity(event.target.value)}
                      autoComplete="address-level2"
                      maxLength={80}
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="checkout-address">Adresa (rruga, numri, kati) *</label>
                  <input
                    id="checkout-address"
                    type="text"
                    placeholder="Adresa"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    autoComplete="street-address"
                    required
                  />
                </div>

                <p className="checkout-payment-note"><Truck size={16} /> Pagesa bëhet me para në dorë kur porosia dorëzohet.</p>
                <button
                  type="submit"
                  className="confirm-order-submit-btn"
                  disabled={isSubmitting || cart.length === 0}
                >
                  <span>{isSubmitting ? 'Duke ruajtur porosinë…' : `Konfirmo porosinë · €${total.toFixed(2)}`}</span>
                  <ArrowRight size={18} />
                </button>
              </form>

              <aside className="checkout-summary-side" aria-label="Përmbledhja e porosisë">
                <h4>Përmbledhja e porosisë <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} artikuj</span></h4>
                <div className="mini-cart-list">
                  {cart.map((item) => (
                    <div key={item.id} className="mini-item">
                      <img src={item.image} alt="" />
                      <div className="mini-item-info">
                        <h5>{item.name}</h5>
                        <span>{item.quantity} × €{Number(item.price).toFixed(2)}</span>
                      </div>
                      <strong className="checkout-item-total">€{(Number(item.price) * item.quantity).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>

                <div className="mini-totals">
                  <div className="mini-row">
                    <span>Nëntotali:</span>
                    <strong>€{subtotal.toFixed(2)}</strong>
                  </div>
                  <div className="mini-row">
                    <span>Transporti:</span>
                    <strong className={shipping === 0 ? "free-text" : ""}>
                      {shipping === 0 ? "FALAS" : `€${shipping.toFixed(2)}`}
                    </strong>
                  </div>
                  <div className="mini-row total-row">
                    <span>Totali:</span>
                    <span className="grand-price">€{total.toFixed(2)}</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
