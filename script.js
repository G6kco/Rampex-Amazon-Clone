const products = [
  { id: 1, name: "Wireless Noise-Cancel Headphones", cat: "Electronics", price: 89.99, old: 129.99, rating: 4.6, reviews: 2381, icon: "🎧" },
  { id: 2, name: "Smart Fitness Watch", cat: "Electronics", price: 59.0, old: 79.0, rating: 4.3, reviews: 1204, icon: "⌚" },
  { id: 3, name: "4K Action Camera", cat: "Electronics", price: 119.5, rating: 4.4, reviews: 860, icon: "📷" },
  { id: 4, name: "Portable Bluetooth Speaker", cat: "Electronics", price: 34.99, old: 49.99, rating: 4.7, reviews: 5120, icon: "🔊" },
  { id: 5, name: "Ceramic Coffee Mug Set (4)", cat: "Home", price: 24.0, rating: 4.5, reviews: 640, icon: "☕" },
  { id: 6, name: "Indoor Potted Plant", cat: "Home", price: 18.75, rating: 4.2, reviews: 312, icon: "🪴" },
  { id: 7, name: "Scented Soy Candle", cat: "Home", price: 12.99, old: 16.99, rating: 4.8, reviews: 1980, icon: "🕯️" },
  { id: 8, name: "Classic Running Shoes", cat: "Fashion", price: 64.0, rating: 4.4, reviews: 2210, icon: "👟" },
  { id: 9, name: "Everyday Backpack", cat: "Fashion", price: 42.5, old: 55.0, rating: 4.6, reviews: 1432, icon: "🎒" },
  { id: 10, name: "Polarized Sunglasses", cat: "Fashion", price: 21.99, rating: 4.1, reviews: 455, icon: "🕶️" },
  { id: 11, name: "Bestselling Mystery Novel", cat: "Books", price: 14.99, rating: 4.7, reviews: 8720, icon: "📕" },
  { id: 12, name: "Beginner's Cookbook", cat: "Books", price: 22.0, old: 28.0, rating: 4.5, reviews: 990, icon: "📗" },
  { id: 13, name: "Building Blocks Set", cat: "Toys", price: 39.99, rating: 4.8, reviews: 3105, icon: "🧱" },
  { id: 14, name: "Plush Teddy Bear", cat: "Toys", price: 16.5, rating: 4.6, reviews: 1175, icon: "🧸" },
  { id: 15, name: "Organic Green Tea (50 bags)", cat: "Grocery", price: 8.99, rating: 4.4, reviews: 702, icon: "🍵" },
  { id: 16, name: "Dark Chocolate Bar Pack", cat: "Grocery", price: 11.25, old: 13.5, rating: 4.7, reviews: 1543, icon: "🍫" },
];

const FREE_DELIVERY_MIN = 35;
const DELIVERY_FEE = 4.99;
const categories = ["all", ...new Set(products.map(p => p.cat))];

const state = {
  category: "all",
  query: "",
  sort: "featured",
  cart: JSON.parse(localStorage.getItem("shopnest-cart") || "{}"), // { id: qty }
};

const $ = sel => document.querySelector(sel);
const money = n => "$" + n.toFixed(2);

/* ---------- Categories ---------- */
function renderCategories() {
  $("#categorySelect").innerHTML = categories
    .map(c => `<option value="${c}">${c === "all" ? "All" : c}</option>`)
    .join("");
  $("#catBar").innerHTML = categories
    .map(c => `<button data-cat="${c}" class="${c === state.category ? "active" : ""}">${c === "all" ? "All Departments" : c}</button>`)
    .join("");
  $("#categorySelect").value = state.category;
}

function setCategory(cat) {
  state.category = cat;
  renderCategories();
  renderProducts();
}

/* ---------- Products ---------- */
function stars(r) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function filteredProducts() {
  const q = state.query.trim().toLowerCase();
  let list = products.filter(p =>
    (state.category === "all" || p.cat === state.category) &&
    (!q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q))
  );
  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return list;
}

function renderProducts() {
  const list = filteredProducts();
  const where = state.category === "all" ? "all departments" : state.category;
  $("#resultInfo").textContent =
    `${list.length} result${list.length === 1 ? "" : "s"} in ${where}` +
    (state.query ? ` for "${state.query}"` : "");

  if (!list.length) {
    $("#productGrid").innerHTML = `<p class="empty">No products match your search. Try another keyword.</p>`;
    return;
  }

  $("#productGrid").innerHTML = list.map(p => {
    const [dollars, cents] = p.price.toFixed(2).split(".");
    const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
    return `
      <article class="card">
        <div class="thumb">${off ? `<span class="deal">-${off}%</span>` : ""}${p.icon}</div>
        <h3>${p.name}</h3>
        <div class="rating">${stars(p.rating)}<small>${p.rating} (${p.reviews.toLocaleString()})</small></div>
        <div class="price"><sup>$</sup>${dollars}<sup>${cents}</sup>${p.old ? `<span class="old">${money(p.old)}</span>` : ""}</div>
        <div class="ship">${p.price >= FREE_DELIVERY_MIN ? "FREE delivery" : "Fast delivery available"}</div>
        <button class="btn primary" data-add="${p.id}">Add to Cart</button>
      </article>`;
  }).join("");
}

/* ---------- Cart ---------- */
function saveCart() {
  localStorage.setItem("shopnest-cart", JSON.stringify(state.cart));
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveCart();
  renderCart();
  const p = products.find(x => x.id === id);
  toast(`Added "${p.name}" to cart`);
}

function changeQty(id, delta) {
  state.cart[id] = (state.cart[id] || 0) + delta;
  if (state.cart[id] <= 0) delete state.cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const entries = Object.entries(state.cart)
    .map(([id, qty]) => ({ p: products.find(x => x.id === +id), qty }))
    .filter(e => e.p);

  const count = entries.reduce((s, e) => s + e.qty, 0);
  const subtotal = entries.reduce((s, e) => s + e.p.price * e.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;

  $("#cartCount").textContent = count;
  $("#subtotal").textContent = money(subtotal);
  $("#delivery").textContent = delivery ? money(delivery) : "FREE";
  $("#total").textContent = money(subtotal + delivery);
  $("#checkoutBtn").disabled = count === 0;

  $("#cartItems").innerHTML = entries.length
    ? entries.map(({ p, qty }) => `
        <div class="cart-item">
          <div class="emoji">${p.icon}</div>
          <div class="info">
            <p>${p.name}</p>
            <span>${money(p.price)} each · ${money(p.price * qty)}</span>
            <div class="qty">
              <button data-dec="${p.id}" aria-label="Decrease">−</button>
              <strong>${qty}</strong>
              <button data-inc="${p.id}" aria-label="Increase">+</button>
              <button class="remove" data-remove="${p.id}">Remove</button>
            </div>
          </div>
        </div>`).join("")
    : `<p class="empty">Your cart is empty.</p>`;
}

function openCart(open) {
  $("#drawer").classList.toggle("open", open);
  $("#overlay").classList.toggle("show", open);
}

function checkout() {
  const count = Object.values(state.cart).reduce((s, q) => s + q, 0);
  const total = $("#total").textContent;
  state.cart = {};
  saveCart();
  renderCart();
  openCart(false);
  toast(`Order placed! ${count} item${count === 1 ? "" : "s"}, ${total}. Thank you!`);
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Events ---------- */
$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  state.query = $("#searchInput").value;
  setCategory($("#categorySelect").value);
});
$("#searchInput").addEventListener("input", e => {
  state.query = e.target.value;
  renderProducts();
});
$("#categorySelect").addEventListener("change", e => setCategory(e.target.value));
$("#catBar").addEventListener("click", e => {
  const cat = e.target.dataset.cat;
  if (cat) setCategory(cat);
});
$("#sortSelect").addEventListener("change", e => {
  state.sort = e.target.value;
  renderProducts();
});
$("#productGrid").addEventListener("click", e => {
  const id = e.target.dataset.add;
  if (id) addToCart(+id);
});
$("#cartItems").addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.inc) changeQty(+d.inc, 1);
  if (d.dec) changeQty(+d.dec, -1);
  if (d.remove) changeQty(+d.remove, -Infinity);
});
$("#cartBtn").addEventListener("click", () => openCart(true));
$("#closeCart").addEventListener("click", () => openCart(false));
$("#overlay").addEventListener("click", () => openCart(false));
$("#checkoutBtn").addEventListener("click", checkout);
document.addEventListener("keydown", e => { if (e.key === "Escape") openCart(false); });

/* ---------- Init ---------- */
renderCategories();
renderProducts();
renderCart();
