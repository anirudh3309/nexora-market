
const $ = id => document.getElementById(id);

const starterProducts = [
  {
    id: 1,
    name: "Minimal Timepiece",
    category: "Accessories",
    price: 2499,
    description: "A refined everyday timepiece with a clean silhouette and timeless appeal.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"
  },
  {
    id: 2,
    name: "Studio Headphones",
    category: "Tech",
    price: 1899,
    description: "A modern audio essential designed for everyday listening.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"
  },
  {
    id: 3,
    name: "Everyday Sneakers",
    category: "Fashion",
    price: 2999,
    description: "A versatile footwear choice for everyday movement and style.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"
  },
  {
    id: 4,
    name: "Essential Backpack",
    category: "Lifestyle",
    price: 1599,
    description: "A practical everyday companion with a clean modern look.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"
  },
  {
    id: 5,
    name: "Modern Sunglasses",
    category: "Accessories",
    price: 999,
    description: "A simple statement accessory made for everyday outfits.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800"
  },
  {
    id: 6,
    name: "Creative Workspace",
    category: "Lifestyle",
    price: 1299,
    description: "Inspiration for a clean, creative and organised workspace.",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
  },
  {
    id: 7,
    name: "Wireless Earbuds",
    category: "Tech",
    price: 1499,
    description: "Compact audio essentials for life on the move.",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=800"
  },
  {
    id: 8,
    name: "Classic Streetwear",
    category: "Fashion",
    price: 1199,
    description: "A relaxed wardrobe essential with a contemporary attitude.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800"
  },
  {
    id: 9,
    name: "Everyday Camera",
    category: "Tech",
    price: 4999,
    description: "Capture your favourite moments and creative ideas.",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800"
  }
];

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

let sellerProducts = readStorage("nexoraProducts", []);
if (!Array.isArray(sellerProducts)) sellerProducts = [];

let products = [...starterProducts, ...sellerProducts];
let cart = readStorage("nexoraCart", []);
if (!Array.isArray(cart)) cart = [];

cart = cart.filter(item =>
  item && Number.isInteger(Number(item.id)) &&
  Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0
);

let activeCategory = "All";
let selectedProductId = null;

function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function saveCart() {
  localStorage.setItem("nexoraCart", JSON.stringify(cart));
}

function renderProducts() {
  const search = $("searchInput").value.trim().toLowerCase();
  const sort = $("sortSelect").value;

  let filtered = products.filter(product => {
    const categoryMatch =
      activeCategory === "All" || product.category === activeCategory;

    const searchMatch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    return categoryMatch && searchMatch;
  });

  if (sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "az") filtered.sort((a, b) => a.name.localeCompare(b.name));

  $("productGrid").innerHTML = filtered.map(product => `
    <article class="product-card" data-product="${product.id}" tabindex="0" role="button" aria-label="View ${safeText(product.name)}">
      <div class="product-image">
        <img src="${safeText(product.image)}" alt="${safeText(product.name)}" loading="lazy">
        <span class="product-tag">NEXORA FIND</span>
      </div>
      <div class="product-info">
        <span class="product-category">${safeText(product.category.toUpperCase())}</span>
        <h3>${safeText(product.name)}</h3>
        <p class="product-description">${safeText(product.description)}</p>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" data-add="${product.id}">ADD +</button>
        </div>
      </div>
    </article>
  `).join("");

  $("emptyState").hidden = filtered.length !== 0;
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  $("cartCount").textContent = count;
  $("cartHeadingCount").textContent = `(${count})`;
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) existing.quantity++;
  else cart.push({ id, quantity: 1 });

  saveCart();
  renderCart();
}

function renderCart() {
  updateCartCount();

  let total = 0;
  const container = $("cartItems");

  if (!cart.length) {
    container.innerHTML = '<p class="cart-empty">Your bag is waiting for something good.</p>';
    $("cartTotal").textContent = formatPrice(0);
    return;
  }

  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    total += product.price * item.quantity;

    return `
      <div class="cart-item">
        <img src="${safeText(product.image)}" alt="${safeText(product.name)}">
        <div>
          <h4>${safeText(product.name)}</h4>
          <p>${formatPrice(product.price)}</p>
          <div class="cart-item-controls">
            <button data-decrease="${product.id}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button data-increase="${product.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-item" data-remove="${product.id}" aria-label="Remove item">×</button>
      </div>
    `;
  }).join("");

  $("cartTotal").textContent = formatPrice(total);
}

function openCart() {
  $("cartOverlay").classList.add("open");
}

function closeCart() {
  $("cartOverlay").classList.remove("open");
}

function openProductDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  selectedProductId = id;
  $("modalName").textContent = product.name;
  $("modalCategory").textContent = product.category;
  $("modalPrice").textContent = formatPrice(product.price);
  $("modalDescription").textContent = product.description;
  $("modalImage").src = product.image;
  $("modalImage").alt = product.name;

  $("productModal").classList.add("open");
}

function closeProductDetails() {
  $("productModal").classList.remove("open");
}

// Product interactions

$("productGrid").addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    event.stopPropagation();
    addToCart(Number(addButton.dataset.add));
    addButton.textContent = "ADDED ✓";
    setTimeout(() => {
      addButton.textContent = "ADD +";
    }, 900);
    return;
  }

  const card = event.target.closest("[data-product]");
  if (card) openProductDetails(Number(card.dataset.product));
});

$("productGrid").addEventListener("keydown", event => {
  if (event.key !== "Enter" && event.key !== " ") return;
  if (event.target.closest("button")) return;

  const card = event.target.closest("[data-product]");
  if (card) {
    event.preventDefault();
    openProductDetails(Number(card.dataset.product));
  }
});

// Product modal

$("closeProductModal").addEventListener("click", closeProductDetails);

$("productModal").addEventListener("click", event => {
  if (event.target === $("productModal")) closeProductDetails();
});

$("modalAddButton").addEventListener("click", () => {
  if (selectedProductId === null) return;
  addToCart(selectedProductId);
  closeProductDetails();
  openCart();
});

// Search and sorting

$("searchInput").addEventListener("input", renderProducts);
$("sortSelect").addEventListener("change", renderProducts);

// Category filters

$("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category-chip").forEach(chip => {
    chip.classList.toggle("active", chip === button);
  });

  renderProducts();
});

// Cart

$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);

$("cartOverlay").addEventListener("click", event => {
  if (event.target === $("cartOverlay")) closeCart();
});

$("cartItems").addEventListener("click", event => {
  const remove = event.target.closest("[data-remove]");
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");

  const button = remove || increase || decrease;
  if (!button) return;

  const id = Number(button.dataset.remove || button.dataset.increase || button.dataset.decrease);
  const item = cart.find(entry => entry.id === id);

  if (!item) return;

  if (remove) cart = cart.filter(entry => entry.id !== id);
  if (increase) item.quantity++;
  if (decrease) {
    item.quantity--;
    if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  }

  saveCart();
  renderCart();
});

// Demo checkout

$("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    alert("Your shopping bag is empty.");
    return;
  }

  alert("This is a demonstration checkout. No payment has been taken.");
});

// Seller application

$("sellerForm").addEventListener("submit", event => {
  event.preventDefault();

  const seller = {
    id: Date.now(),
    name: $("sellerName").value.trim(),
    product: $("sellerProduct").value.trim(),
    price: Number($("sellerPrice").value),
    category: $("sellerCategory").value,
    email: $("sellerEmail").value.trim()
  };

  if (
    !seller.name ||
    !seller.product ||
    !seller.email ||
    !seller.category ||
    !Number.isFinite(seller.price) ||
    seller.price <= 0
  ) {
    $("sellerMessage").textContent = "Please check your details and try again.";
    return;
  }

  const applications = readStorage("nexoraApplications", []);
  applications.push(seller);
  localStorage.setItem("nexoraApplications", JSON.stringify(applications));

  $("sellerMessage").textContent = "Your demo application has been saved in this browser.";
  $("sellerForm").reset();
});

// Mobile navigation

$("mobileMenuButton").addEventListener("click", () => {
  $("mobileMenuButton").setAttribute(
    "aria-expanded",
    $("mainNav").classList.contains("mobile-open") ? "false" : "true"
  );
});

// Give navigation an ID and toggle its mobile menu.
const navigation = document.querySelector(".main-nav");
navigation.id = "mainNav";

$("mobileMenuButton").addEventListener("click", () => {
  navigation.classList.toggle("mobile-open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navigation.classList.remove("mobile-open"));
});

// Keyboard support

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeProductDetails();
    navigation.classList.remove("mobile-open");
  }
});

// Initialise

renderProducts();
renderCart();
