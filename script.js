
const defaultProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1499,
    category: "Technology",
    icon: "🎧"
  },
  {
    id: 2,
    name: "Minimal Streetwear Tee",
    price: 799,
    category: "Fashion",
    icon: "👕"
  },
  {
    id: 3,
    name: "Smart Watch",
    price: 2199,
    category: "Technology",
    icon: "⌚"
  },
  {
    id: 4,
    name: "Premium Backpack",
    price: 1299,
    category: "Accessories",
    icon: "🎒"
  },
  {
    id: 5,
    name: "Classic Sneakers",
    price: 1899,
    category: "Fashion",
    icon: "👟"
  },
  {
    id: 6,
    name: "Wireless Earbuds",
    price: 999,
    category: "Technology",
    icon: "🎵"
  }
];

let products = [
  ...defaultProducts,
  ...JSON.parse(localStorage.getItem("nexoraProducts") || "[]")
];

let cart = JSON.parse(localStorage.getItem("nexoraCart") || "[]");
let selectedCategory = "All";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");

function saveData() {
  localStorage.setItem(
    "nexoraProducts",
    JSON.stringify(products.filter(p => p.id > 6))
  );

  localStorage.setItem("nexoraCart", JSON.stringify(cart));
}

function renderProducts() {
  const search = searchInput.value.toLowerCase();

  const filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  productGrid.innerHTML = "";

  emptyMessage.hidden = filtered.length !== 0;

  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageArea = product.image
      ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" onerror="this.style.display='none'">`
      : `<span class="product-placeholder">${product.icon || "✦"}</span>`;

    card.innerHTML = `
      <div class="product-image">${imageArea}</div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h3>${escapeHTML(product.name)}</h3>
        <div class="product-bottom">
          <span class="product-price">₹${product.price.toLocaleString("en-IN")}</span>
          <button class="add-button" data-add="${product.id}">
            + Add to cart
          </button>
        </div>
      </div>
    `;

    productGrid.appendChild(card);
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderCart() {
  cartCount.textContent = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartItems = document.getElementById("cartItems");

  cartItems.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    total += product.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <div>
        <strong>${escapeHTML(product.name)}</strong>
        <div>₹${product.price.toLocaleString("en-IN")} × ${item.quantity}</div>
      </div>
      <div>
        <button data-minus="${item.id}">−</button>
        <button data-plus="${item.id}">+</button>
        <button data-remove="${item.id}">Remove</button>
      </div>
    `;

    cartItems.appendChild(row);
  });

  document.getElementById("cartTotal").textContent =
    `₹${total.toLocaleString("en-IN")}`;

  saveData();
}

function addToCart(id) {
  const item = cart.find(item => item.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  renderCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  renderCart();
}

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(".filter").forEach(filter => {
    filter.classList.remove("active");
  });

  button.classList.add("active");
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  addToCart(Number(button.dataset.add));
  button.textContent = "Added ✓";

  setTimeout(() => {
    button.textContent = "+ Add to cart";
  }, 900);
});

document.getElementById("cartButton").addEventListener("click", () => {
  cartOverlay.classList.add("open");
});

document.getElementById("closeCart").addEventListener("click", () => {
  cartOverlay.classList.remove("open");
});

cartOverlay.addEventListener("click", event => {
  if (event.target === cartOverlay) {
    cartOverlay.classList.remove("open");
  }
});

document.getElementById("cartItems").addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) changeQuantity(Number(plus.dataset.plus), 1);
  if (minus) changeQuantity(Number(minus.dataset.minus), -1);

  if (remove) {
    const id = Number(remove.dataset.remove);
    cart = cart.filter(item => item.id !== id);
    renderCart();
  }
});

document.getElementById("sellForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const category = document.getElementById("productCategory").value;
  const image = document.getElementById("productImage").value.trim();

  if (!name || !Number.isFinite(price) || price <= 0) {
    alert("Please enter a valid product name and price.");
    return;
  }

  const newProduct = {
    id: Date.now(),
    name,
    price,
    category,
    image,
    icon: "✦"
  };

  products.push(newProduct);
  saveData();

  event.target.reset();
  selectedCategory = "All";

  document.querySelectorAll(".filter").forEach(filter => {
    filter.classList.toggle(
      "active",
      filter.dataset.category === "All"
    );
  });

  renderProducts();
  document.getElementById("shop").scrollIntoView({
    behavior: "smooth"
  });

  alert("Your demo product has been listed!");
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  alert(
    "Welcome to NEXORA MARKET!\n\nThis is currently a demo marketplace. Real checkout and payments are not connected yet."
  );
});

renderProducts();
renderCart();
