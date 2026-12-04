import { useState } from "react";

export default function CartPanel({
  cart,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  submitting,
  feedback,
  recentOrders,
}) {
  const [customerName, setCustomerName] = useState("");
  const [orderQuery, setOrderQuery] = useState("");

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onPlaceOrder(customerName, () => setCustomerName(""));
  };

  const normalizedQuery = orderQuery.trim().toLowerCase();
  const filteredOrders = (recentOrders || []).filter((order) => {
    if (!normalizedQuery) return true;
    return (
      order.orderId.toLowerCase().includes(normalizedQuery) ||
      order.customerName.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <aside className="sidebar-column">
      <div className="panel-box">
        <h2>Active Order Cart</h2>

        {cart.length === 0 ? (
          <p className="empty-note">
            Your order cart is empty. Add items from the catalog to route an order.
          </p>
        ) : (
          <ul className="cart-list">
            {cart.map((item) => (
              <li key={item.id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <span className="cart-meta">
                    ${item.price.toFixed(2)} x {item.quantity} = $
                    {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
                <div className="cart-actions">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => onRemoveItem(item.id)}
                  >
                    X
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="total-row">
          <span>Order Total</span>
          <strong>${totalAmount.toFixed(2)}</strong>
        </div>

        <form onSubmit={handleSubmit} className="checkout-form">
          <input
            type="text"
            placeholder="Customer or company name..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            disabled={submitting || cart.length === 0}
          />
          <button
            type="submit"
            className="submit-order-btn"
            disabled={submitting || cart.length === 0}
          >
            {submitting ? "Routing Order..." : "Place Order (POST)"}
          </button>
        </form>

        {feedback && (
          <div className={`feedback-banner ${feedback.type}`}>
            {feedback.text}
          </div>
        )}
      </div>

      <div className="panel-box">
        <div className="orders-header">
          <h2>Recent API Orders</h2>
          <span className="order-count">{filteredOrders.length}</span>
        </div>

        {(recentOrders || []).length > 0 && (
          <input
            type="text"
            className="order-search-input"
            placeholder="Search by customer or ORD-#..."
            value={orderQuery}
            onChange={(e) => setOrderQuery(e.target.value)}
          />
        )}

        {(recentOrders || []).length === 0 ? (
          <p className="empty-note">No orders routed yet.</p>
        ) : filteredOrders.length === 0 ? (
          <p className="empty-note">No matching orders found.</p>
        ) : (
          <ul className="order-history">
            {filteredOrders.map((order) => (
              <li key={order.orderId} className="order-record">
                <div className="order-top">
                  <strong>{order.orderId}</strong>
                  <span>${order.totalAmount.toFixed(2)}</span>
                </div>
                <p className="order-customer">
                  {order.customerName} - {order.items.length} item(s)
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
