
/* =========================================
   NEXORA MARKET V11
   Frontend Marketplace
========================================= */

const products = [
  {
    id: 1,
    name: "Aero X Smartwatch",
    category: "technology",
    price: 2499,
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"
  },
  {
    id: 2,
    name: "Minimal Street Sneakers",
    category: "fashion",
    price: 1899,
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
  },
  {
    id: 3,
    name: "Studio Wireless Headphones",
    category: "technology",
    price: 3299,
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"
  },
  {
    id: 4,
    name: "Essential Everyday Backpack",
    category: "lifestyle",
    price: 1499,
    badge: "New",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"
  },
  {
    id: 5,
    name: "Classic Urban Sunglasses",
    category: "fashion",
    price: 999,
    badge: "Limited",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"
  },
  {
    id: 6,
    name: "Premium Desk Setup",
    category: "lifestyle",
    price: 2799,
    badge: "Featured",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=700"
  },
  {
    id: 7,
    name: "Portable Bluetooth Speaker",
    category: "technology",
    price: 1799,
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700"
  },
  {
    id: 8,
    name: "Everyday Minimal Watch",
    category: "fashion",
    price: 2199,
    badge: "New",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700"
  }
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const productGrid = $("#productGrid");
const searchInput = $("#searchInput");
const sortSelect = $("#sortSelect");
const emptyState = $("#emptyState");

let activeCategory = "all";
let cart = JSON.parse(localStorage.getItem("nexora_v11_cart") || "[]");

/* =========================================
   PRODUCTS
========================================= */

function formatPrice(price) {
  return "₹" + price.toLocaleString("en-IN");
}

function renderProducts() {
  if (!productGrid) return;

  const search = (searchInput?.value || "").trim().toLowerCase();

  let filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "all" ||
      product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  if (sortSelect?.value === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortSelect?.value === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortSelect?.value === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  productGrid.innerHTML = "";

  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";

    const imageBox = document.createElement("div");
    imageBox.className = "product-image";

    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = product.badge;

    imageBox.append(image, badge);

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("div");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.textContent = "View details";
    viewButton.addEventListener("click", () => openProduct(product.id));

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "Add to cart";
    addButton.addEventListener("click", () => addToCart(product.id));

    actions.append(viewButton, addButton);
    info.append(category, name, price, actions);
    card.append(imageBox, info);

    productGrid.appendChild(card);
  });

  if (emptyState) {
    emptyState.hidden = filtered.length > 0;
  }
}

/* =========================================
   CATEGORY FILTERS
========================================= */

$$(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category || "all";

    $$(".filter").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    renderProducts();
  });
});

/* =========================================
   COLLECTION LINKS
========================================= */

$$("[data-collection]").forEach(link => {
  link.addEventListener("click", () => {
    activeCategory = link.dataset.collection || "all";

    $$(".filter").forEach(button => {
      const active = button.dataset.category === activeCategory;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    renderProducts();
  });
});

/* =========================================
   SEARCH AND SORT
========================================= */

searchInput?.addEventListener("input", renderProducts);
sortSelect?.addEventListener("change", renderProducts);

/* =========================================
   CART
========================================= */

function saveCart() {
  localStorage.setItem("nexora_v11_cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function renderCart() {
  const cartItems = $("#cartItems");
  const cartCount = $("#cartCount");
  const cartTotal = $("#cartTotal");

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cartCount) cartCount.textContent = totalItems;

  let total = 0;

  if (cartItems) {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Your cart is empty.";
      cartItems.appendChild(empty);
    }

    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (!product) return;

      total += product.price * item.quantity;

      const row = document.createElement("div");
      row.className = "cart-item";

      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name;

      const details = document.createElement("div");

      const title = document.createElement("h4");
      title.textContent = product.name;

      const amount = document.createElement("p");
      amount.textContent =
        `${formatPrice(product.price)} × ${item.quantity}`;

      details.append(title, amount);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => removeFromCart(item.id));

      row.append(image, details, remove);
      cartItems.appendChild(row);
    });
  }

  if (cartTotal) cartTotal.textContent = formatPrice(total);
}

function openCart() {
  $("#cartDrawer")?.classList.add("open");
  $("#overlay")?.classList.add("active");
}

function closeCart() {
  $("#cartDrawer")?.classList.remove("open");
  $("#overlay")?.classList.remove("active");
}

$("#openCart")?.addEventListener("click", openCart);
$("#closeCart")?.addEventListener("click", closeCart);
$("#overlay")?.addEventListener("click", closeCart);

/* =========================================
   PRODUCT DETAILS MODAL
========================================= */

function openProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const modal = $("#productModal");
  const content = $("#modalContent");

  if (!modal || !content) return;

  content.innerHTML = "";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.className = "modal-product-image";

  const details = document.createElement("div");
  details.className = "modal-product-details";

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category;

  const title = document.createElement("h2");
  title.textContent = product.name;

  const price = document.createElement("h3");
  price.textContent = formatPrice(product.price);

  const add = document.createElement("button");
  add.type = "button";
  add.className = "primary-btn";
  add.textContent = "Add to cart";
  add.addEventListener("click", () => {
    closeProduct();
    addToCart(product.id);
  });

  details.append(category, title, price, add);
  content.append(image, details);

  modal.classList.add("active");
}

function closeProduct() {
  $("#productModal")?.classList.remove("active");
}

$("#closeModal")?.addEventListener("click", closeProduct);

$("#productModal")?.addEventListener("click", event => {
  if (event.target.id === "productModal") closeProduct();
});

/* =========================================
   THEME SWITCH
========================================= */

const savedTheme = localStorage.getItem("nexora_v11_theme");

if (savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", "dark");
}

$("#themeToggle")?.addEventListener("click", () => {
  const isDark =
    document.documentElement.getAttribute("data-theme") === "dark";

  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("nexora_v11_theme", "light");
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("nexora_v11_theme", "dark");
  }
});

/* =========================================
   MOBILE MENU
========================================= */

$("#menuToggle")?.addEventListener("click", () => {
  $(".nav-links")?.classList.toggle("open");
});

$$(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    $(".nav-links")?.classList.remove("open");
  });
});

/* =========================================
   SELLER APPLICATION DEMO
========================================= */

$("#sellerFormElement")?.addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;
  const message = $("#formMessage");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  if (message) {
    message.textContent =
      "Application saved in this browser demo. No information was sent.";
  }

  form.reset();
});

/* =========================================
   CHECKOUT DEMO
========================================= */

$("#checkoutButton")?.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  alert(
    "This is a marketplace demo. Online payments are not connected yet."
  );
});

/* =========================================
   KEYBOARD SUPPORT
========================================= */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeProduct();
  }
});

/* =========================================
   INITIALIZE
========================================= */

renderProducts();
renderCart();

console.log("NEXORA MARKET V11 initialized.");
