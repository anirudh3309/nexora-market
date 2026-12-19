
const $ = id => document.getElementById(id);

const starterProducts = [
  {
    id: 1,
    name: "Minimal Timepiece",
    category: "Accessories",
    price: 2499,
    description: "A clean, modern timepiece designed for everyday style.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"
  },
  {
    id: 2,
    name: "Urban Headphones",
    category: "Tech",
    price: 1899,
    description: "A modern audio accessory for your everyday playlist.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"
  },
  {
    id: 3,
    name: "Everyday Sneakers",
    category: "Fashion",
    price: 2999,
    description: "A versatile sneaker style for your daily adventures.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
  },
  {
    id: 4,
    name: "Essential Backpack",
    category: "Lifestyle",
    price: 1599,
    description: "Carry your everyday essentials in a simple, practical design.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"
  },
  {
    id: 5,
    name: "Modern Sunglasses",
    category: "Accessories",
    price: 999,
    description: "A statement accessory to complete your look.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"
  },
  {
    id: 6,
    name: "Desk Essentials",
    category: "Lifestyle",
    price: 1299,
    description: "Give your workspace a clean and organised feel.",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=700"
  }
];

const savedProducts = JSON.parse(localStorage.getItem("nexoraProducts") || "[]");
let products = [...starterProducts, ...savedProducts];

let cart = JSON.parse(localStorage.getItem("nexoraCart") || "[]");
let activeCategory = "All";
let selectedProductId = null;

function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

function saveCart() {
  localStorage.setItem("nexoraCart", JSON.stringify(cart));
}

function renderProducts() {
  const search = $("searchInput").value.toLowerCase();

  const filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "All" || product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  $("productGrid").innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">NEXORA FIND</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category.toUpperCase()}</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>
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

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function renderCart() {
  updateCartCount();

  const cartItems = $("cartItems");

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your bag is currently empty.</p>';
    $("cartTotal").textContent = formatPrice(0);
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    total += product.price * item.quantity;

    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <h4>${product.name}</h4>
          <p>${formatPrice(product.price)} × ${item.quantity}</p>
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

// Product details

function openProductDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  selectedProductId = id;

  $("modalName").textContent = product.name;
  $("modalCategory").textContent = product.category;
  $("modalPrice").textContent = formatPrice(product.price);
  $("modalDescription").textContent =
    product.description || "Discover something different with NEXORA MARKET.";

  $("modalImage").src = product.image || "";
  $("modalImage").alt = product.name;

  $("productModal").classList.add("open");
}

function closeProductDetails() {
  $("productModal").classList.remove("open");
}

// Product click and add button

$("productGrid").addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    event.stopPropagation();

    addToCart(Number(addButton.dataset.add));

    addButton.textContent = "ADDED ✓";
    setTimeout(() => {
      addButton.textContent = "ADD +";
    }, 1000);

    return;
  }

  const card = event.target.closest(".product-card");
  if (!card) return;

  const button = card.querySelector("[data-add]");
  if (button) {
    openProductDetails(Number(button.dataset.add));
  }
});

// Product modal controls

$("closeProductModal").addEventListener("click", closeProductDetails);

$("productModal").addEventListener("click", event => {
  if (event.target === $("productModal")) {
    closeProductDetails();
  }
});

$("modalAddButton").addEventListener("click", () => {
  if (selectedProductId === null) return;

  addToCart(selectedProductId);
  closeProductDetails();
  openCart();
});

// Search

$("searchInput").addEventListener("input", renderProducts);

// Category filters

$("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".filter").forEach(filter => {
    filter.classList.remove("active");
  });

  button.classList.add("active");
  renderProducts();
});

// Cart controls

$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);

$("cartOverlay").addEventListener("click", event => {
  if (event.target === $("cartOverlay")) closeCart();
});

$("cartItems").addEventListener("click", event => {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;

  const id = Number(removeButton.dataset.remove);

  cart = cart.filter(item => item.id !== id);

  saveCart();
  renderCart();
});

// Demo checkout

$("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    alert("Your bag is empty!");
    return;
  }

  alert("Welcome to NEXORA MARKET! This is a demo checkout. Real payments are not enabled.");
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
    email: $("sellerContact").value.trim()
  };

  if (!seller.name || !seller.product || !seller.price || !seller.category || !seller.email) {
    $("sellerMessage").textContent = "Please complete all fields.";
    return;
  }

  const applications = JSON.parse(
    localStorage.getItem("nexoraApplications") || "[]"
  );

  applications.push(seller);

  localStorage.setItem("nexoraApplications", JSON.stringify(applications));

  $("sellerMessage").textContent =
    "Application saved in this browser! This is a demo request.";

  $("sellerForm").reset();
});

// Escape key

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeProductDetails();
    closeCart();
  }
});

// Start website

renderProducts();
renderCart();
