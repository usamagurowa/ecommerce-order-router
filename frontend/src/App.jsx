import { useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import CartPanel from "./components/CartPanel";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [prodRes, ordRes] = await Promise.all([
          fetch(`${API_BASE}/products`),
          fetch(`${API_BASE}/orders`),
        ]);
        const prodData = await prodRes.json();
        const ordData = await ordRes.json();
        setProducts(prodData);
        setOrders(ordData);
      } catch {
        setStatusMessage({
          type: "error",
          text: "Backend unreachable. Start Express on port 5000.",
        });
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  const handleAddToCart = (product, quantity) => {
    setStatusMessage(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity }];
    });
  };

  const handleRemoveItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmitOrder = async (customerName) => {
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          items: cart.map(({ id, quantity }) => ({ id, quantity })),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setStatusMessage({ type: "error", text: data.error || "Order failed." });
        return false;
      }

      setProducts(data.updatedProducts);
      setOrders((prev) => [data.order, ...prev]);
      setCart([]);
      setStatusMessage({
        type: "success",
        text: `${data.order.orderId} confirmed! Stock updated via Express.`,
      });
      return true;
    } catch {
      setStatusMessage({ type: "error", text: "Network error sending POST /api/orders." });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Full-Stack React + Express REST Router</span>
          <h1>DevGear Catalog &amp; Order Router</h1>
        </div>
        <div className="api-badge">
          <span className="dot"></span> API: {import.meta.env.VITE_API_URL ? "Live Render API" : "localhost:5000"}
        </div>
      </header>

      <div className="filter-bar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <main className="workspace-grid">
        <section>
          {loading ? (
            <p className="muted-text">Fetching catalog from GET /api/products...</p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => {
                const inCart = cart.find((c) => c.id === product.id);
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    inCartQty={inCart ? inCart.quantity : 0}
                    onAddToCart={handleAddToCart}
                  />
                );
              })}
            </div>
          )}
        </section>

        <CartPanel
          cart={cart}
          orders={orders}
          onRemoveItem={handleRemoveItem}
          onSubmitOrder={handleSubmitOrder}
          submitting={submitting}
          statusMessage={statusMessage}
        />
      </main>
    </div>
  );
}

