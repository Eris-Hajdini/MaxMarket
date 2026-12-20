import React, { useState } from 'react';
import { X, Truck, Package, Clock, CheckCircle2, MapPin, Calendar, Filter, Search } from 'lucide-react';

const formatOrderDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? (value || 'Sot')
    : date.toLocaleString('sq-AL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

export default function CustomerOrdersModal({ isOpen, onClose, orders, currentUser, onTrackOrder }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [isTracking, setIsTracking] = useState(false);

  if (!isOpen) return null;

  // Account history is bound to the authenticated customer ID; guest orders stay session-local.
  const userOrders = currentUser
    ? orders.filter((order) => currentUser.id
      ? String(order.customerId) === String(currentUser.id)
      : order.email?.toLowerCase() === currentUser.email?.toLowerCase())
    : [];

  const onTheWayOrders = userOrders.filter((o) => o.status === 'on_the_way');
  const completedOrders = userOrders.filter((o) => o.status === 'completed');
  const pendingOrders = userOrders.filter((o) => o.status === 'pending');

  const displayOrders = filterStatus === 'all'
    ? userOrders
    : filterStatus === 'on_the_way'
      ? onTheWayOrders
      : filterStatus === 'completed'
        ? completedOrders
        : pendingOrders;

  const handleTrackSubmit = async (event) => {
    event.preventDefault();
    setTrackingError('');
    setTrackingOrder(null);
    setIsTracking(true);
    try {
      const result = await onTrackOrder(orderId.trim(), phone.trim());
      setTrackingOrder(result);
    } catch (error) {
      setTrackingError(error.message || 'Porosia nuk mund të gjurmohej.');
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="add-product-backdrop" onClick={onClose}>
      <div className="customer-status-modal" onClick={(e) => e.stopPropagation()}>
        <button className="add-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="customer-status-header">
          <div className="client-pill-badge">
            <Package size={15} /> Porositë e Mia
          </div>
          <h2>Gjurmo Porositë Tuaja</h2>
          <p>Kontrolloni përditësimet e dërgesës suaj në çdo kohë.</p>

          <form onSubmit={handleTrackSubmit} className="customer-order-lookup">
            <label htmlFor="track-order-id">Gjurmo porosinë me numrin e saj dhe telefonin</label>
            <div className="customer-order-lookup-fields">
              <input
                id="track-order-id"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="Numri i porosisë"
                required
              />
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Telefoni gjatë porosisë"
                required
              />
              <button type="submit" disabled={isTracking}>
                <Search size={16} /> {isTracking ? 'Duke kërkuar…' : 'Gjurmo'}
              </button>
            </div>
            {trackingError && <p className="customer-order-lookup-error" role="alert">{trackingError}</p>}
          </form>

          {/* Customer Orders Filter Tabs */}
          <div className="orders-status-tabs client-filter-tabs">
            <button
              className={`status-tab-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              <Filter size={13} />
              <span>Të Gjitha ({userOrders.length})</span>
            </button>

            <button
              className={`status-tab-btn on-the-way ${filterStatus === 'on_the_way' ? 'active' : ''}`}
              onClick={() => setFilterStatus('on_the_way')}
            >
              <Truck size={13} />
              <span>Rrugës ({onTheWayOrders.length})</span>
            </button>

            <button
              className={`status-tab-btn completed ${filterStatus === 'completed' ? 'active' : ''}`}
              onClick={() => setFilterStatus('completed')}
            >
              <CheckCircle2 size={13} />
              <span>Të Kompletuara ({completedOrders.length})</span>
            </button>

            <button
              className={`status-tab-btn pending ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              <Clock size={13} />
              <span>Në Përgatitje ({pendingOrders.length})</span>
            </button>
          </div>
        </div>

        <div className="customer-orders-body">
          {trackingOrder && (
            <div className="client-order-tracker-card">
              <div className="tracker-top-row">
                <div>
                  <span className="tracker-code">{trackingOrder.orderId}</span>
                  <span className="tracker-date">
                    <Calendar size={13} /> {formatOrderDate(trackingOrder.createdAt)}
                  </span>
                </div>
                <div className="tracker-status-tag">
                  {trackingOrder.status === 'completed' ? (
                    <span className="completed-tag"><CheckCircle2 size={16} /> E Dorëzuar</span>
                  ) : trackingOrder.status === 'on_the_way' ? (
                    <span className="live-ontheway-tag"><Truck size={16} /> Rrugës te Ju</span>
                  ) : (
                    <span className="pending-tag"><Clock size={16} /> Në Përgatitje</span>
                  )}
                </div>
              </div>
              <div className="client-items-preview">
                {trackingOrder.items?.map((item) => (
                  <div key={item.id} className="client-item-line">
                    <img src={item.image} alt={item.name} />
                    <span>{item.quantity}× {item.name}</span>
                    <strong>€{(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
              {trackingOrder.transportCompany && (
                <p className="transport-info-client">Transportuesi: <strong>{trackingOrder.transportCompany}</strong></p>
              )}
              <div className="client-order-total">Totali: <strong>€{Number(trackingOrder.total).toFixed(2)}</strong></div>
            </div>
          )}
          {displayOrders.length === 0 ? (
            <div className="customer-no-orders">
              <Package size={48} className="empty-box-icon" />
              <h3>
                {filterStatus === 'on_the_way'
                  ? 'Nuk keni asnjë porosi që është rrugës aktualisht'
                  : filterStatus === 'completed'
                    ? 'Nuk keni asnjë porosi të kompletuar'
                    : filterStatus === 'pending'
                      ? 'Nuk keni asnjë porosi në përgatitje'
                      : 'Nuk keni asnjë porosi të regjistruar'}
              </h3>
              <p>Kur bëni porosi në dyqan, statusi i tyre do të përditësohet në kohë reale këtu.</p>
            </div>
          ) : (
            displayOrders.map((order) => {
              const isOnTheWay = order.status === 'on_the_way';
              const isCompleted = order.status === 'completed';
              const isPending = order.status === 'pending';

              return (
                <div 
                  key={order.orderId} 
                  className={`client-order-tracker-card ${isOnTheWay ? 'card-ontheway' : isCompleted ? 'card-completed' : ''}`}
                >
                  <div className="tracker-top-row">
                    <div>
                      <span className="tracker-code">{order.orderId}</span>
                      <span className="tracker-date">
                        <Calendar size={13} /> {formatOrderDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="tracker-status-tag">
                      {isOnTheWay ? (
                        <span className="live-ontheway-tag">
                          <Truck size={17} className="truck-bounce-icon" />
                          <span>Porosia është Rrugës!</span>
                        </span>
                      ) : isCompleted ? (
                        <span className="completed-tag">
                          <CheckCircle2 size={16} />
                          <span>E Dorëzuar me Sukses</span>
                        </span>
                      ) : (
                        <span className="pending-tag">
                          <Clock size={16} />
                          <span>Në Përgatitje</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visual Progress Stepper */}
                  <div className="delivery-stepper-wrap">
                    <div className={`step-item ${isPending || isOnTheWay || isCompleted ? 'reached' : ''}`}>
                      <div className="step-circle">1</div>
                      <span className="step-text">Pranuar</span>
                    </div>
                    <div className={`step-connector ${isOnTheWay || isCompleted ? 'active' : ''}`}></div>

                    <div className={`step-item ${isOnTheWay || isCompleted ? 'reached' : ''} ${isOnTheWay ? 'pulsing-step' : ''}`}>
                      <div className="step-circle">
                        <Truck size={14} />
                      </div>
                      <span className="step-text">Rrugës te Ju</span>
                    </div>
                    <div className={`step-connector ${isCompleted ? 'active' : ''}`}></div>

                    <div className={`step-item ${isCompleted ? 'reached' : ''}`}>
                      <div className="step-circle">✓</div>
                      <span className="step-text">Dorëzuar</span>
                    </div>
                  </div>

                  {/* Highlights if On The Way */}
                  {isOnTheWay && (
                    <div className="ontheway-live-alert">
                      <Truck size={20} className="text-orange" />
                      <div>
                        <strong>Kujdes: Porosia juaj po vjen!</strong>
                        <p>Korrieri i MixZone është rrugës drejt adresës: <b>{order.address}, {order.city}</b>. Mbani telefonin hapur ({order.phone}).</p>
                        {order.transportCompany && (
                          <p className="transport-info-client">🚚 Transportohet nga: <strong>{order.transportCompany}</strong></p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Items preview */}
                  <div className="client-items-preview">
                    {order.items && order.items.map((it) => (
                      <div key={it.id} className="client-item-line">
                        <img src={it.image} alt={it.name} />
                        <span>{it.quantity}× {it.name}</span>
                        <strong>€{(it.price * it.quantity).toFixed(2)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="client-order-bottom">
                    <div className="client-address-detail">
                      <MapPin size={14} />
                      <span>{order.address}, {order.city}</span>
                    </div>
                    <div className="client-order-total">
                      Totali: <strong>€{order.total ? order.total.toFixed(2) : '0.00'}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
