
const products = [
  {
    id: 1,
    name: "Essential Smart Watch",
    category: "Technology",
    price: 2499,
    label: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85",
    description: "A sleek everyday watch with a premium-inspired design."
  },
  {
    id: 2,
    name: "Minimal Everyday Sneakers",
    category: "Fashion",
    price: 1899,
    label: "POPULAR",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
    description: "A bold sneaker style for everyday outfits."
  },
  {
    id: 3,
    name: "Studio Headphones",
    category: "Technology",
    price: 3299,
    label: "FEATURED",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85",
    description: "Modern over-ear headphones for your listening setup."
  },
  {
    id: 4,
    name: "Classic Leather Bag",
    category: "Accessories",
    price: 2199,
    label: "NEW",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85",
    description: "A versatile bag with a timeless silhouette."
  },
  {
    id: 5,
    name: "Modern Desk Setup",
    category: "Lifestyle",
    price: 4599,
    label: "EDITOR'S PICK",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=85",
    description: "Inspiration for a clean and productive workspace."
  },
  {
    id: 6,
    name: "Urban Sunglasses",
    category: "Accessories",
    price: 1299,
    label: "TRENDING",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85",
    description: "A statement accessory for everyday looks."
  },
  {
    id: 7,
    name: "Premium Streetwear",
    category: "Fashion",
    price: 1599,
    label: "LIMITED STYLE",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85",
    description: "A clean streetwear essential for your collection."
  },
  {
    id: 8,
    name: "Wireless Speaker",
    category: "Technology",
    price: 2799,
    label: "POPULAR",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=85",
    description: "A compact speaker for your music setup."
  },
  {
    id: 9,
    name: "Lifestyle Backpack",
    category: "Lifestyle",
    price: 1999,
    label: "NEW",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85",
    description: "A practical backpack for everyday adventures."
  }
];

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const productTotal = document.getElementById("productTotal");
const emptyState = document.getElementById("emptyState");

let activeCategory = "All";
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("nexora_v10_cart"));
    return Array.isArray(saved)
      ? saved.filter(item =>
          Number.isInteger(item.id) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          products.some(product => product.id === item.id)
        )
      : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("nexora_v10_cart", JSON.stringify(cart));
}

function formatPrice(price) {
  return "₹" + price.toLocaleString("en-IN");
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();

  let filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "All" || product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  switch (sortSelect.value) {
    case "low":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "high":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "az":
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.style.opacity='0.2'"
        >
        <span class="product-label">${product.label}</span>
      </div>
      <div class="product-details">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-btn" data-add="${product.id}" type="button">
            + Add to bag
          </button>
        </div>
      </div>
    </article>
  `).join("");

  productTotal.textContent = `${filtered.length} PRODUCTS FOUND`;
  emptyState.hidden = filtered.length !== 0;
}

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;

    document.querySelectorAll(".category-card").forEach(card => {
      card.classList.toggle("active", card === button);
    });

    renderProducts();
    document.getElementById("explore").scrollIntoView({
      behavior: "smooth"
    });
  });
});

function addToCart(id) {
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function changeQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(entry => entry.id !== id);
  }

  saveCart();
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  cartCount.textContent = count;

  const total = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);

  cartTotal.textContent = formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = `
      <p class="empty-state">Your bag is empty.<br>Discover something you love.</p>
    `;
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);

    return `
      <div class="cart-row">
        <img src="${product.image}" alt="${product.name}">
        <div class="cart-row-info">
          <strong>${product.name}</strong>
          <small>${formatPrice(product.price)}</small>
        </div>
        <div class="quantity-controls">
          <button type="button" data-change="${product.id}" data-amount="-1">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-change="${product.id}" data-amount="1">+</button>
        </div>
      </div>
    `;
  }).join("");
}

const overlay = document.getElementById("overlay");
const cartDrawer = document.getElementById("cartDrawer");
const productModal = document.getElementById("productModal");

function openCart() {
  closeModal();
  overlay.classList.add("show");
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  updateOverlay();
}

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);

function updateOverlay() {
  const active =
    cartDrawer.classList.contains("open") ||
    productModal.classList.contains("open");

  overlay.classList.toggle("show", active);
  document.body.style.overflow = active ? "hidden" : "";
}

overlay.addEventListener("click", () => {
  closeCart();
  closeModal();
});

function openProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  document.getElementById("modalContent").innerHTML = `
    <div class="modal-layout">
      <img src="${product.image}" alt="${product.name}">
      <div>
        <span class="product-category">${product.category}</span>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <strong class="product-price">${formatPrice(product.price)}</strong>
        <button class="primary-btn" type="button" data-modal-add="${product.id}">
          Add to bag ↗
        </button>
      </div>
    </div>
  `;

  productModal.classList.add("open");
  updateOverlay();
}

function closeModal() {
  productModal.classList.remove("open");
  updateOverlay();
}

document.getElementById("closeModal").addEventListener("click", closeModal);

productGrid.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    event.stopPropagation();
    addToCart(Number(addButton.dataset.add));
    return;
  }

  const card = event.target.closest("[data-product-id]");

  if (card) {
    openProduct(Number(card.dataset.productId));
  }
});

document.getElementById("modalContent").addEventListener("click", event => {
  const button = event.target.closest("[data-modal-add]");
  if (!button) return;

  addToCart(Number(button.dataset.modalAdd));
  closeModal();
  openCart();
});

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;

  changeQuantity(
    Number(button.dataset.change),
    Number(button.dataset.amount)
  );
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  alert("Welcome to NEXORA! This is a demo checkout. No payment has been collected.");
});

document.getElementById("sellerFormElement").addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;
  const data = new FormData(form);

  const application = {
    name: String(data.get("name")).trim(),
    email: String(data.get("email")).trim(),
    product: String(data.get("product")).trim(),
    details: String(data.get("details")).trim(),
    submittedAt: new Date().toISOString()
  };

  if (!application.name || !application.email || !application.product) {
    return;
  }

  try {
    const existing = JSON.parse(
      localStorage.getItem("nexora_v10_applications") || "[]"
    );

    if (!Array.isArray(existing)) throw new Error("Invalid saved data");

    existing.push(application);

    localStorage.setItem(
      "nexora_v10_applications",
      JSON.stringify(existing)
    );

    document.getElementById("formMessage").textContent =
      "Application saved in this browser! This demo does not send it to NEXORA.";

    form.reset();
  } catch {
    document.getElementById("formMessage").textContent =
      "Unable to save this application. Please check browser storage.";
  }
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");

  localStorage.setItem(
    "nexora_v10_theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
});

if (localStorage.getItem("nexora_v10_theme") === "dark") {
  document.body.classList.add("dark");
}

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeModal();
  }
});

renderProducts();
renderCart();
