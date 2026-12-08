// Replace with your friend's WhatsApp number (with country code, no '+' or leading '0')
// Example for Pakistan: 923001234567
const SHOP_WHATSAPP_NUMBER = "923001234567";

// Sample products (we will replace this array with Supabase database fetch in Step 2)
const products = [
  { id: 1, name: "Spiral Ruled Register (300 Pages)", category: "Notebooks", price: 320, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Spiral+Register" },
  { id: 2, name: "Piano Ballpoint Pen (Pack of 10)", category: "Pens", price: 250, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Ballpoint+Pens" },
  { id: 3, name: "Oxford Progressive English Book 9", category: "Textbooks", price: 890, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=English+Textbook" },
  { id: 4, name: "12-Color Water Paint & Brush Set", category: "Art", price: 450, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Water+Paints" },
  { id: 5, name: "Heavy Duty Office Stapler + Pins", category: "Office", price: 550, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Office+Stapler" },
  { id: 6, name: "A4 Printing Paper Rim (500 Sheets)", category: "Office", price: 1450, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=A4+Paper+Rim" },
  { id: 7, name: "Geometry Box Stainless Steel", category: "Notebooks", price: 380, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Geometry+Box" },
  { id: 8, name: "Whiteboard Marker Set (4 Colors)", category: "Pens", price: 300, image: "https://placehold.co/300x200/e2e8f0/1e3a8a?text=Markers" }
];

let cart = JSON.parse(localStorage.getItem("book_depot_cart")) || [];
let currentCategory = "All";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartItemsContainer = document.getElementById("cartItems");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

// Render Products
function renderProducts() {
  const query = searchInput.value.toLowerCase();
  const filtered = products.filter(p => {
    const matchesCat = currentCategory === "All" || p.category === currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p>No items found matching your search.</p>`;
    return;
  }

  productGrid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <div>
        <img src="${product.image}" alt="${product.name}" class="product-img" />
        <span class="product-cat">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
      </div>
      <div>
        <div class="product-price">Rs. ${product.price}</div>
        <button class="add-btn" onclick="addToCart(${product.id})">+ Add to Cart</button>
      </div>
    </div>
  `).join("");
}

// Cart Functions
function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find(p => p.id === productId);
    cart.push({ ...product, qty: 1 });
  }
  saveAndRenderCart();
}

function updateQty(productId, change) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveAndRenderCart();
}

function saveAndRenderCart() {
  localStorage.setItem("book_depot_cart", JSON.stringify(cart));
  
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  cartCount.textContent = totalItems;
  cartTotal.textContent = totalPrice;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p style="color:#6b7280; text-align:center; margin-top:20px;">Your cart is empty.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <div style="font-size:0.85rem; color:#4b5563;">Rs. ${item.price} x ${item.qty} = Rs. ${item.price * item.qty}</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

// Validate Checkout Form
function getCustomerDetails() {
  if (cart.length === 0) {
    alert("Your cart is empty! Please add books or stationery first.");
    return null;
  }
  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();

  if (!name || !phone || !address) {
    alert("Please fill in your Name, Phone Number, and Delivery Address.");
    return null;
  }
  return { name, phone, address };
}

// Handle Order Submission (COD or WhatsApp)
function processOrder(method) {
  const customer = getCustomerDetails();
  if (!customer) return;

  const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  // Build item list string
  const itemsText = cart.map(item => `• ${item.name} (x${item.qty}) - Rs. ${item.price * item.qty}`).join("\n");

  if (method === "WhatsApp") {
    const message = `*New Order: ${orderId}*\n` +
      `*Method:* WhatsApp Order\n\n` +
      `*Customer:* ${customer.name}\n` +
      `*Phone:* ${customer.phone}\n` +
      `*Address:* ${customer.address}\n\n` +
      `*Items:*\n${itemsText}\n\n` +
      `*Total Bill:* Rs. ${totalPrice}`;

    const whatsappUrl = `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  }

  // Clear cart & show confirmation
  cart = [];
  saveAndRenderCart();
  document.getElementById("checkoutForm").reset();
  toggleCart(false);

  document.getElementById("confirmMessage").innerHTML = 
    `Order ID: <strong>${orderId}</strong><br>` +
    `Payment Method: <strong>${method}</strong><br>` +
    `Total: <strong>Rs. ${totalPrice}</strong><br><br>` +
    `We will contact you shortly at ${customer.phone} to confirm delivery.`;
  document.getElementById("confirmModal").classList.remove("hidden");
}

// Drawer & Event Listeners
function toggleCart(open) {
  cartDrawer.classList.toggle("open", open);
  cartOverlay.classList.toggle("hidden", !open);
}

document.getElementById("openCartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCartBtn").addEventListener("click", () => toggleCart(false));
cartOverlay.addEventListener("click", () => toggleCart(false));
document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("confirmModal").classList.add("hidden");
});

document.getElementById("codOrderBtn").addEventListener("click", () => processOrder("Cash on Delivery"));
document.getElementById("whatsappOrderBtn").addEventListener("click", () => processOrder("WhatsApp"));

searchInput.addEventListener("input", renderProducts);

document.querySelectorAll(".cat-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

// Initial Load
renderProducts();
saveAndRenderCart();
