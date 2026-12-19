
const starterProducts = [
  {
    id: 1,
    name: "Minimalist Timepiece",
    price: 2499,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 2,
    name: "Essential Streetwear",
    price: 999,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 3,
    name: "Studio Headphones",
    price: 1799,
    category: "Technology",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 4,
    name: "Everyday Sneakers",
    price: 2199,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 5,
    name: "Modern Backpack",
    price: 1499,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 6,
    name: "Wireless Audio",
    price: 1299,
    category: "Technology",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=85"
  }
];

const PRODUCT_KEY = "nexora_v3_products";
const CART_KEY = "nexora_v3_cart";

function readStorage(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

let customProducts = readStorage(PRODUCT_KEY, []);
let cart = readStorage(CART_KEY, []);
let products = [...starterProducts, ...customProducts];
let activeCategory = "All";

const $ = id => document.getElementById(id);

function saveData() {
  localStorage.setItem(PRODUCT_KEY, JSON.stringify(customProducts));
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

function renderProducts() {
  const search = $("searchInput").value.trim().toLowerCase();

  const visibleProducts = products.filter(product => {
    const matchesCategory =
      activeCategory === "All" ||
      product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  $("productGrid").innerHTML = "";
  $("emptyMessage").hidden = visibleProducts.length > 0;

  $("resultLabel").textContent =
    String(visibleProducts.length).padStart(2, "0") + " / PRODUCTS";

  visibleProducts.forEach((product, index) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = escapeHTML(product.image || "");

    card.innerHTML = `
      <div class="product-image">
        <img
          src="${image}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.hidden=false"
        >
        <div class="product-image-fallback" hidden>✳</div>
        <span class="product-badge">${index < 3 ? "NEXORA FIND" : "DISCOVER"}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h3>${escapeHTML(product.name)}</h3>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" data-add="${product.id}">ADD +</button>
        </div>
      </div>
    `;

    $("productGrid").appendChild(card);
  });
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("cartCount").textContent = count;

  let total = 0;
  $("cartItems").innerHTML = "";

  if (cart.length === 0) {
    $("cartItems").innerHTML =
      `<div class="cart-empty">Your bag is waiting for its first find. ✳</div>`;
  }

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    total += product.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <div>
        <strong>${escapeHTML(product.name)}</strong>
        <small>${formatPrice(product.price)} each</small>
        <br>
        <button class="remove-item" data-remove="${product.id}">REMOVE</button>
      </div>
      <div class="quantity-control">
        <button data-minus="${product.id}" aria-label="Decrease quantity">−</button>
        <span>${item.quantity}</span>
        <button data-plus="${product.id}" aria-label="Increase quantity">+</button>
      </div>
    `;

    $("cartItems").appendChild(row);
  });

  $("cartTotal").textContent = formatPrice(total);
  saveData();
}

function addToCart(id) {
  const item = cart.find(entry => entry.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  renderCart();
}

function updateQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(entry => entry.id !== id);
  }

  renderCart();
}

function openCart() {
  $("cartOverlay").classList.add("open");
  document.body.classList.add("cart-open");
}

function closeCart() {
  $("cartOverlay").classList.remove("open");
  document.body.classList.remove("cart-open");
}

// Product search
$("searchInput").addEventListener("input", renderProducts);

// Category filtering
$("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(category => {
    category.classList.toggle("active", category === button);
  });

  renderProducts();
});

// Add products
$("productGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  addToCart(Number(button.dataset.add));

  const original = button.textContent;
  button.textContent = "ADDED ✓";

  setTimeout(() => {
    button.textContent = original;
  }, 1000);
});

// Cart controls
$("cartButton").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);

$("cartOverlay").addEventListener("click", event => {
  if (event.target === $("cartOverlay")) closeCart();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

$("cartItems").addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) updateQuantity(Number(plus.dataset.plus), 1);
  if (minus) updateQuantity(Number(minus.dataset.minus), -1);

  if (remove) {
    const id = Number(remove.dataset.remove);
    cart = cart.filter(item => item.id !== id);
    renderCart();
  }
});

// Seller listing
$("sellForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("productName").value.trim();
  const price = Number($("productPrice").value);
  const category = $("productCategory").value;
  const image = $("productImage").value.trim();

  if (!name || !Number.isFinite(price) || price <= 0) {
    alert("Please enter a valid product name and price.");
    return;
  }

  if (image) {
    try {
      const parsed = new URL(image);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Invalid image URL");
      }
    } catch {
      alert("Please enter a valid image URL beginning with https://");
      return;
    }
  }

  const product = {
    id: Date.now(),
    name,
    price,
    category,
    image
  };

  customProducts.push(product);
  products.push(product);
  saveData();

  event.target.reset();

  activeCategory = "All";
  document.querySelectorAll(".category").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === "All"
    );
  });

  renderProducts();

  $("shop").scrollIntoView({ behavior: "smooth" });
  alert("Your demo listing has been published!");
});

// Demo checkout
$("checkoutButton").addEventListener("click", () => {
  alert(
    "Thank you for exploring NEXORA MARKET!\n\nThis is a demo. No orders or payments can currently be placed."
  );
});

// Mobile navigation
$("menuButton").addEventListener("click", () => {
  $("nav").classList.toggle("open");
});

document.querySelectorAll(".nav a").forEach(link => {
  link.addEventListener("click", () => {
    $("nav").classList.remove("open");
  });
});

// Initial page
renderProducts();
renderCart();
