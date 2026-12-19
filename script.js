
const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1499,
    icon: "🎧",
    description: "Premium wireless audio experience."
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "Electronics",
    price: 1999,
    icon: "⌚",
    description: "Modern smartwatch for everyday use."
  },
  {
    id: 3,
    name: "Streetwear T-Shirt",
    category: "Fashion",
    price: 599,
    icon: "👕",
    description: "Comfortable everyday streetwear."
  },
  {
    id: 4,
    name: "Laptop Backpack",
    category: "Accessories",
    price: 899,
    icon: "🎒",
    description: "Stylish backpack for your laptop."
  },
  {
    id: 5,
    name: "Gaming Mouse",
    category: "Electronics",
    price: 799,
    icon: "🖱️",
    description: "Precision mouse for gaming."
  },
  {
    id: 6,
    name: "Classic Sneakers",
    category: "Fashion",
    price: 1799,
    icon: "👟",
    description: "Clean and comfortable sneakers."
  }
];

let cart = [];

const productContainer = document.getElementById("products");

function renderProducts(items) {
  productContainer.innerHTML = "";

  if (items.length === 0) {
    productContainer.innerHTML = "<p>No products found.</p>";
    return;
  }

  items.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-image">${product.icon}</div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <p>Category: ${product.category}</p>
      <div class="price">₹${product.price.toLocaleString("en-IN")}</div>
      <button class="primary-btn" data-id="${product.id}">
        Add to Cart
      </button>
    `;

    productContainer.appendChild(card);
  });
}

productContainer.addEventListener("click", event => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const product = products.find(item => item.id === id);

  if (product) {
    cart.push(product);
    updateCart();
    alert(product.name + " added to cart!");
  }
});

function updateCart() {
  const count = document.getElementById("cart-count");
  if (count) count.textContent = cart.length;
}

renderProducts(products);
