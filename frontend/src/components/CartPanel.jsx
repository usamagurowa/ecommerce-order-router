import { useState } from "react";

export default function CartPanel({
  cart,
  orders,
  onRemoveItem,
  onSubmitOrder,
  submitting,
  statusMessage,
}) {
  const [customerName, setCustomerName] = useState("");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    const success = await onSubmitOrder(customerName);
    if (success) {
      setCustomerName("");
    }
  };

  return (
    <aside className="order-sidebar">
      <div className="panel-card">
        <h2>Active Order Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</h2>

        {cart.length === 0 ? (
          <p className="muted-text">Select products from the catalog to build an order.</p>
        ) : (
          <ul className="cart-list">
            {cart.map((item) => (
              <li key={item.id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {item.quantity} × ${item.price.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => onRemoveItem(item.id)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="total-bar">
          <span>Order Total</span>
          <strong>${total.toFixed(2)}</strong>
        </div>

        <form onSubmit={handleCheckout} className="checkout-form">
          <input
            type="text"
            placeholder="Customer / Developer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
          <button
            type="submit"
            className="checkout-btn"
            disabled={cart.length === 0 || submitting}
          >
            {submitting ? "Routing POST /api/orders..." : "Place Order (POST)"}
          </button>
        </form>

        {statusMessage && (
          <div className={`status-banner ${statusMessage.type}`}>
            {statusMessage.text}
          </div>
        )}
      </div>

      <div className="panel-card">
        <h2>Recent API Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="muted-text">No orders routed yet.</p>
        ) : (
          <div className="order-history">
            {orders.map((ord) => (
              <div key={ord.orderId} className="order-entry">
                <div className="order-entry-top">
                  <span className="order-id">{ord.orderId}</span>
                  <strong>${ord.totalAmount.toFixed(2)}</strong>
                </div>
                <p>Customer: {ord.customerName}</p>
                <small>{ord.items.length} line item(s) • Stock synced</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
