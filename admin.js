const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const logoutBtn = document.getElementById("logoutBtn");

// Check Login Session on Load
async function checkAuth() {
  const { data: { session } } = await db.auth.getSession();
  if (session) {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    fetchOrders();
    fetchAdminProducts();
  } else {
    loginSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
    logoutBtn.classList.add("hidden");
  }
}

// Login Handler
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPassword").value;

  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    alert("Login failed: " + error.message);
  } else {
    checkAuth();
  }
});

// Logout Handler
logoutBtn.addEventListener("click", async () => {
  await db.auth.signOut();
  checkAuth();
});

// Fetch & Display Customer Orders
async function fetchOrders() {
  const ordersList = document.getElementById("ordersList");
  const { data, error } = await db
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    ordersList.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    ordersList.innerHTML = `<p>No orders received yet.</p>`;
    return;
  }

  ordersList.innerHTML = data.map(order => {
    const itemsHtml = order.items.map(i => `<li>${i.name} (x${i.qty}) — Rs. ${i.price * i.qty}</li>`).join("");
    const dateStr = new Date(order.created_at).toLocaleString();

    return `
      <div class="order-card">
        <div class="order-top">
          <div>
            <strong>${order.order_code}</strong> • <span class="badge">${order.method}</span>
            <div style="font-size:0.8rem; color:#6b7280;">${dateStr}</div>
          </div>
          <div>
            <select onchange="updateOrderStatus(${order.id}, this.value)" style="padding:6px; border-radius:4px;">
              <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>🟡 Pending</option>
              <option value="Confirmed" ${order.status === "Confirmed" ? "selected" : ""}>🔵 Confirmed</option>
              <option value="Out for Delivery" ${order.status === "Out for Delivery" ? "selected" : ""}>🚚 Out for Delivery</option>
              <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>🟢 Delivered</option>
              <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>🔴 Cancelled</option>
            </select>
          </div>
        </div>
        <p><strong>Customer:</strong> ${order.customer_name} (${order.phone})</p>
        <p><strong>Address:</strong> ${order.address}</p>
        <ul style="margin:8px 0 8px 20px; font-size:0.9rem;">${itemsHtml}</ul>
        <strong>Total Bill: Rs. ${order.total_amount}</strong>
      </div>
    `;
  }).join("");
}

// Update Order Status
async function updateOrderStatus(orderId, newStatus) {
  const { error } = await db
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);

  if (error) alert("Failed to update status: " + error.message);
}

// Add New Product
document.getElementById("addProductForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCategory").value;
  const price = Number(document.getElementById("prodPrice").value);
  const image = document.getElementById("prodImage").value.trim();

  const { error } = await db.from("products").insert([{ name, category, price, image }]);
  if (error) {
    alert("Error adding product: " + error.message);
  } else {
    document.getElementById("addProductForm").reset();
    fetchAdminProducts();
  }
});

// Fetch & Delete Products
async function fetchAdminProducts() {
  const list = document.getElementById("adminProductsList");
  const { data } = await db.from("products").select("*").order("id", { ascending: false });

  if (!data || data.length === 0) {
    list.innerHTML = `<p>No products in store.</p>`;
    return;
  }

  list.innerHTML = data.map(p => `
    <div class="prod-row">
      <div>
        <strong>${p.name}</strong> <span style="font-size:0.85rem; color:#6b7280;">(${p.category})</span>
        <div>Rs. ${p.price}</div>
      </div>
      <button class="btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
    </div>
  `).join("");
}

async function deleteProduct(id) {
  if (!confirm("Delete this item from the store?")) return;
  await db.from("products").delete().eq("id", id);
  fetchAdminProducts();
}

checkAuth();
