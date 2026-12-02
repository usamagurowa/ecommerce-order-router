import { useState } from "react";

export default function ProductCard({ product, inCartQty, onAddToCart }) {
  const [selectedQty, setSelectedQty] = useState(1);

  const availableToAdd = product.stock - inCartQty;
  const isOutOfStock = availableToAdd <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    const qty = Math.min(selectedQty, availableToAdd);
    onAddToCart(product, qty);
    setSelectedQty(1);
  };

  return (
    <article className={`product-card ${isOutOfStock ? "out-of-stock" : ""}`}>
      <div className="card-top">
        <span className="category-pill">{product.category}</span>
        <span className={`stock-badge ${product.stock <= 3 ? "low" : ""}`}>
          {product.stock > 0 ? `${product.stock} in stock` : "Sold Out"}
        </span>
      </div>

      <h3>{product.name}</h3>
      <p className="description">{product.description}</p>

      <div className="price-row">
        <span className="price">${product.price.toFixed(2)}</span>
        {inCartQty > 0 && <span className="in-cart-tag">{inCartQty} in cart</span>}
      </div>

      <div className="card-actions">
        <div className="qty-stepper">
          <button
            type="button"
            disabled={isOutOfStock || selectedQty <= 1}
            onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <span>{isOutOfStock ? 0 : selectedQty}</span>
          <button
            type="button"
            disabled={isOutOfStock || selectedQty >= availableToAdd}
            onClick={() => setSelectedQty((q) => Math.min(availableToAdd, q + 1))}
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="add-btn"
          disabled={isOutOfStock}
          onClick={handleAdd}
        >
          {isOutOfStock ? "Out of Stock" : "Add to Order"}
        </button>
      </div>
    </article>
  );
}
