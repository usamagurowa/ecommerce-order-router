const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const STORE_PATH = path.join(__dirname, "store.json");

app.use(cors());
app.use(express.json());

const defaultProducts = [
  {
    id: 1,
    name: "Mechanical Keychron K2 Keyboard",
    category: "Peripherals",
    price: 89.99,
    stock: 6,
    badge: "Best Seller",
    description: "Compact 75% wireless mechanical keyboard with tactile brown switches.",
  },
  {
    id: 2,
    name: "UltraWide 34\" Curved Dev Monitor",
    category: "Displays",
    price: 429.0,
    stock: 3,
    badge: "Low Stock",
    description: "WQHD IPS panel tuned for split-screen IDE and terminal workflows.",
  },
  {
    id: 3,
    name: "NVMe Gen4 1TB Developer SSD",
    category: "Storage",
    price: 115.5,
    stock: 10,
    badge: "In Stock",
    description: "7,300 MB/s read speed for fast Docker builds and local databases.",
  },
  {
    id: 4,
    name: "Ergonomic Vertical Mouse Pro",
    category: "Peripherals",
    price: 54.0,
    stock: 8,
    badge: "Popular",
    description: "Adjustable DPI wireless mouse designed for long coding sessions.",
  },
  {
    id: 5,
    name: "USB-C 10-in-1 Thunderbolt Hub",
    category: "Accessories",
    price: 74.99,
    stock: 4,
    badge: "Essential",
    description: "Dual 4K HDMI, Gigabit Ethernet, and 100W PD pass-through charging.",
  },
  {
    id: 6,
    name: "Noise-Canceling Studio Headphones",
    category: "Audio",
    price: 159.0,
    stock: 5,
    badge: "Top Rated",
    description: "40-hour battery life with multipoint Bluetooth for deep focus.",
  },
];

function loadStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const initialState = { products: defaultProducts, orders: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialState, null, 2), "utf8");
    return initialState;
  }

  const raw = fs.readFileSync(STORE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  return {
    products: Array.isArray(parsed.products) ? parsed.products : defaultProducts,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
  };
}

function saveStore(state) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), "utf8");
}

let store = loadStore();

app.get("/api/products", (req, res) => {
  res.json(store.products);
});

app.get("/api/orders", (req, res) => {
  res.json(store.orders);
});

app.post("/api/orders", (req, res) => {
  const { customerName, items } = req.body;

  if (!customerName || !customerName.trim()) {
    return res.status(400).json({ error: "Customer name is required." });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must include at least one item." });
  }

  for (const item of items) {
    const product = store.products.find((p) => p.id === item.id);
    if (!product) {
      return res.status(404).json({ error: `Product ID ${item.id} not found.` });
    }
    if (item.quantity <= 0 || item.quantity > product.stock) {
      return res.status(400).json({
        error: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
      });
    }
  }

  let totalAmount = 0;
  const orderItems = items.map((item) => {
    const product = store.products.find((p) => p.id === item.id);
    product.stock -= item.quantity;
    const subtotal = Number((product.price * item.quantity).toFixed(2));
    totalAmount += subtotal;
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      subtotal,
    };
  });

  const newOrder = {
    orderId: `ORD-${1000 + store.orders.length + 1}`,
    customerName: customerName.trim(),
    items: orderItems,
    totalAmount: Number(totalAmount.toFixed(2)),
    createdAt: new Date().toISOString(),
  };

  store.orders.unshift(newOrder);
  saveStore(store);

  res.status(201).json({
    message: "Order placed successfully!",
    order: newOrder,
    updatedProducts: store.products,
  });
});

app.listen(PORT, () => {
  console.log(`E-Commerce Order Router API running at http://localhost:${PORT}`);
});
