<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Owner Panel - Book Depot</title>
  <link rel="stylesheet" href="css/style.css" />
  <style>
    .admin-box { max-width: 400px; margin: 60px auto; background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .admin-box input, .admin-form input, .admin-form select { width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #d1d5db; border-radius: 6px; }
    .panel-grid { display: grid; grid-template-columns: 1fr; gap: 24px; margin-top: 24px; padding-bottom: 40px; }
    .card-box { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .order-card { border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px; margin-bottom: 12px; }
    .order-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: bold; background: #dbeafe; color: #1e3a8a; }
    .prod-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e7eb; padding: 10px 0; }
    .btn-danger { background: #dc2626; color: white; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; }
  </style>
</head>
<body>

  <header class="navbar">
    <div class="container nav-content">
      <div class="logo">
        <h1>🔐 Owner Dashboard</h1>
        <p>Manage Customer Orders & Store Inventory</p>
      </div>
      <div>
        <a href="index.html" style="color:white; margin-right:16px; text-decoration:none;">← View Store</a>
        <button id="logoutBtn" class="cart-btn hidden">Logout</button>
      </div>
    </div>
  </header>

  <!-- Login Form -->
  <div id="loginSection" class="admin-box">
    <h2 style="margin-bottom:14px;">Owner Login</h2>
    <form id="loginForm">
      <input type="email" id="adminEmail" placeholder="Owner Email" required />
      <input type="password" id="adminPassword" placeholder="Password" required />
      <button type="submit" class="btn-cod" style="width:100%;">Login</button>
    </form>
  </div>

  <!-- Dashboard Content -->
  <main id="dashboardSection" class="container panel-grid hidden">
    
    <!-- Orders List -->
    <section class="card-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h2>📦 Customer Orders</h2>
        <button onclick="fetchOrders()" class="cat-btn">↻ Refresh</button>
      </div>
      <div id="ordersList">Loading orders...</div>
    </section>

    <!-- Add & Manage Products -->
    <section class="card-box">
      <h2 style="margin-bottom:14px;">➕ Add New Book / Stationery</h2>
      <form id="addProductForm" class="admin-form">
        <input type="text" id="prodName" placeholder="Item Name (e.g., Physics Class 10 Textbook)" required />
        <select id="prodCategory" required>
          <option value="Textbooks">Textbooks</option>
          <option value="Notebooks">Notebooks & Registers</option>
          <option value="Pens">Pens & Markers</option>
          <option value="Art">Art Supplies</option>
          <option value="Office">Office Stationery</option>
        </select>
        <input type="number" id="prodPrice" placeholder="Price in Rs. (e.g., 450)" required />
        <input type="url" id="prodImage" placeholder="Image URL (optional)" />
        <button type="submit" class="btn-whatsapp" style="width:100%;">Add Item to Store</button>
      </form>

      <h3 style="margin:24px 0 10px;">Current Store Inventory</h3>
      <div id="adminProductsList">Loading products...</div>
    </section>

  </main>

  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="js/config.js"></script>
  <script src="js/admin.js"></script>
</body>
</html>
