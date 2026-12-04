# E-Commerce Product Catalog & Order Router

A full-stack web application for browsing developer hardware, managing real-time inventory stock, and routing customer orders with persistent server-side JSON storage.

## Tech Stack
- **Frontend:** React (Vite), JSX (ProductCard, CartPanel), Custom Dark-Mode CSS
- **Backend:** Node.js, Express, CORS, Local JSON Storage (backend/store.json)

## Features
- **Live Product Catalog & Filtering:** Filter hardware items by category (Peripherals, Displays, Storage, Accessories, Audio) with real-time stock badges.
- **Stock-Protected Cart:** Prevents adding more units than currently available in inventory.
- **Order Routing & Persistence:** Submitting an order validates stock on the server, deducts purchased quantities, generates a unique ORD-XXXX receipt ID, and saves updated products and orders to backend/store.json.
- **Order History Search:** Filter past orders instantaneously by customer name or order ID.

## API Endpoints
- GET /api/products - Returns all products and current stock levels
- GET /api/orders - Returns all persisted customer orders
- POST /api/orders - Validates stock, creates an order receipt, and updates store.json

## Run Locally
1. Start the Backend API: cd backend && npm install && node server.js
2. Start the Frontend App: cd frontend && npm install && npm run dev
3. Open http://localhost:5173/ in your browser.
