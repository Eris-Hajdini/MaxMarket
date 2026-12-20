import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Package, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CheckoutModal({ isOpen = true, onClose, cart, currentUser, onOrderPlaced, onViewMyOrders }) {
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Prishtinë');
  const [otherCity, setOtherCity] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-fill customer info if logged in
  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      if (currentUser.name && !name) setName(currentUser.name);
      if (currentUser.email && !email) setEmail(currentUser.email);
    }
  }, [currentUser, isOpen]);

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
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.5 }
      });
    } catch (error) {
      setSubmitError(error.message || 'Porosia nuk mund të ruhej. Kontrolloni stokun dhe provoni përsëri.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnToWebsite = () => {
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
      <div className="checkout-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={handleReturnToWebsite}>
          <X size={20} />
        </button>

        {isSuccess ? (
          <div
            className="checkout-success-box"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              minHeight: '340px',
              padding: '36px 24px',
            }}
          >
            <div className="success-anim-icon">
              <CheckCircle size={64} color="#2b8a3e" />
            </div>
            <h2>Porosia u Konfirmua me Sukses!</h2>
            <p className="order-code-badge">Numri i Porosisë: <strong>{createdOrder?.orderId}</strong></p>
            <p className="success-sub">Totali për pagesë në dorë: <strong>€{Number(createdOrder?.total || 0).toFixed(2)}</strong></p>
            <p className="success-sub" style={{ maxWidth: '460px', margin: '10px auto 24px' }}>
              Faleminderit <strong>{name} {surname}</strong>! Porosia juaj u ruajt. Mbajeni numrin e porosisë dhe telefonin për ta gjurmuar.
            </p>

            <div className="success-actions-row" style={{ justifyContent: 'center' }}>
              <button className="view-my-order-btn" onClick={handleGoToMyOrders}>
                <Package size={17} />
                <span>Shiko tek Porositë e Mia</span>
              </button>
              <button className="done-btn" onClick={handleReturnToWebsite}>
                Kthehu në Dyqan
              </button>
            </div>
          </div>
        ) : (
          <div className="checkout-form-container">
            <div className="checkout-header">
              <h2>Përfundo Porosinë</h2>
              <p>Plotësoni të dhënat e sakta për dërgimin e pakos tek ju.</p>
            </div>

            <div className="checkout-grid-layout">
              {/* Form Side */}
              <form onSubmit={handleSubmit} className="checkout-form">
                {submitError && <div className="clean-auth-alert error" role="alert">{submitError}</div>}
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Emri *</label>
                    <input
                      type="text"
                      placeholder="Emri"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Mbiemri *</label>
                    <input
                      type="text"
                      placeholder="Mbiemri"
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Numri i Telefonit *</label>
                    <input
                      type="tel"
                      placeholder="Numri i telefonit"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Qyteti *</label>
                    <select value={city} onChange={(e) => setCity(e.target.value)} required>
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
                      maxLength={80}
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Adresa e Plotë (Rruga, Numri, Kati) *</label>
                  <input
                    type="text"
                    placeholder="Adresa"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                <p className="checkout-payment-note">Pagesa bëhet me para në dorë kur porosia dorëzohet.</p>
                <button
                  type="submit"
                  className="confirm-order-submit-btn"
                  disabled={isSubmitting || cart.length === 0}
                  style={{
                    background: '#bd4d2e',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '14px 20px',
                    fontSize: '0.96rem',
                    fontWeight: 700,
                    boxShadow: '0 4px 12px rgba(189, 77, 46, 0.2)',
                    marginTop: '4px',
                  }}
                >
                  <span>{isSubmitting ? 'Duke ruajtur porosinë…' : `Konfirmo Porosinë (€${total.toFixed(2)})`}</span>
                  <ArrowRight size={18} />
                </button>
              </form>

              {/* Mini Cart Summary Side */}
              <div
                className="checkout-summary-side"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px',
                }}
              >
                <h4 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 700, color: '#0f172a', paddingBottom: '10px', borderBottom: '1px solid #e2e8f0' }}>
                  Përmbledhja ({cart.reduce((s, i) => s + i.quantity, 0)} artikuj)
                </h4>
                <div className="mini-cart-list">
                  {cart.map((item) => (
                    <div key={item.id} className="mini-item">
                      <img src={item.image} alt={item.name} />
                      <div className="mini-item-info">
                        <h5>{item.name}</h5>
                        <span>{item.quantity} × €{item.price.toFixed(2)}</span>
                      </div>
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
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
