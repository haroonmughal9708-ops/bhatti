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
const prodImageFileInput = document.getElementById("prodImageFile");
const imagePreview = document.getElementById("imagePreview");

// Show live preview when friend selects or snaps a photo
prodImageFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    imagePreview.src = URL.createObjectURL(file);
    imagePreview.classList.remove("hidden");
  } else {
    imagePreview.classList.add("hidden");
  }
});

// Add New Product + Upload Image to Supabase Storage
document.getElementById("addProductForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById("addProdBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Uploading & Saving...";

  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCategory").value;
  const price = Number(document.getElementById("prodPrice").value);
  const file = prodImageFileInput.files[0];

  let imageUrl = "";

  // 1. Upload image if one was chosen
  if (file) {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    const { error: uploadError } = await db.storage
      .from("product-images")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false
      });

    if (uploadError) {
      alert("Image upload failed: " + uploadError.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "+ Add Item to Store";
      return;
    }

    // 2. Get the public URL of the uploaded photo
    const { data: publicUrlData } = db.storage
      .from("product-images")
      .getPublicUrl(fileName);

    imageUrl = publicUrlData.publicUrl;
  }

  // 3. Save product details + image URL into database
  const { error: dbError } = await db
    .from("products")
    .insert([{ name, category, price, image: imageUrl }]);

  submitBtn.disabled = false;
  submitBtn.textContent = "+ Add Item to Store";

  if (dbError) {
    alert("Error adding product: " + dbError.message);
  } else {
    document.getElementById("addProductForm").reset();
    imagePreview.classList.add("hidden");
    fetchAdminProducts();
  }
});

// Fetch & Delete Products (also removes photo from Storage to save space)
async function fetchAdminProducts() {
  const list = document.getElementById("adminProductsList");
  const { data } = await db.from("products").select("*").order("id", { ascending: false });

  if (!data || data.length === 0) {
    list.innerHTML = `<p>No products in store.</p>`;
    return;
  }

  list.innerHTML = data.map(p => `
    <div class="prod-row">
      <div style="display:flex; align-items:center; gap:12px;">
        <img src="${p.image || 'https://placehold.co/60x60?text=No+Img'}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;" />
        <div>
          <strong>${p.name}</strong> <span style="font-size:0.85rem; color:#6b7280;">(${p.category})</span>
          <div>Rs. ${p.price}</div>
        </div>
      </div>
      <button class="btn-danger" onclick="deleteProduct(${p.id}, '${p.image || ''}')">Delete</button>
    </div>
  `).join("");
}

async function deleteProduct(id, imageUrl) {
  if (!confirm("Delete this item from the store?")) return;

  // Delete photo from Storage bucket if it was uploaded there
  if (imageUrl && imageUrl.includes("/product-images/")) {
    const fileName = imageUrl.split("/product-images/")[1];
    await db.storage.from("product-images").remove([fileName]);
  }

  await db.from("products").delete().eq("id", id);
  fetchAdminProducts();
}
