/* =========================================================
   GEEKMARKET — каталог, фільтри за фандомом, кошик, замовлення в Telegram
   Підключати ПІСЛЯ prices.js та products.js
   ========================================================= */

const CONFIG = {
  // URL твого Cloudflare Worker (див. README.md). Порожньо = замовлення копіюється в буфер для Instagram.
  ORDER_ENDPOINT: "",
  // Посилання на опубліковану Google Таблицю (CSV) з актуальними цінами. Порожньо = ціни з prices.js.
  PRICE_SHEET_CSV_URL: "",
  INSTAGRAM_URL: "https://www.instagram.com/geek.market.ua/",
  // true = шукати фото в img/<id>.jpg (наприклад img/genshin-cards.jpg), інакше емодзі-заглушки
  USE_IMAGES: false
};

const CART_STORAGE_KEY = "geekmarket_cart_v2";

const ICON_PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
const ICON_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;

// =========================================================
// Допоміжні функції
// =========================================================
function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPrice(amount) {
  return `${Number(amount).toLocaleString("uk-UA")} грн`;
}

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id === "string" && i.qty > 0) : [];
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (err) {
    /* localStorage заблокований, ігноруємо */
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  elements.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      /* пробуємо запасний спосіб */
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (err) {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}

// =========================================================
// Збірка каталогу з FANDOMS + TYPES + priceList
// =========================================================
function buildProducts() {
  const priceById = Object.fromEntries(priceList.map((p) => [p.id, p.price]));
  const result = [];

  FANDOMS.forEach((fandom) => {
    fandom.items.forEach((typeId) => {
      const type = TYPES[typeId];
      if (!type) return;
      const price = priceById[type.priceId];
      if (typeof price !== "number") return;

      result.push({
        id: `${fandom.id}-${typeId}`,
        typeId,
        fandomId: fandom.id,
        fandomName: fandom.name,
        title: fandom.id === "other" ? type.label : `${type.label} — ${fandom.name}`,
        description: type.desc,
        price,
        category: type.cat,
        categoryLabel: CATEGORY_LABELS[type.cat],
        emoji: type.emoji,
        image: CONFIG.USE_IMAGES ? `img/${fandom.id}-${typeId}.jpg` : "",
        isNew: (fandom.new || []).includes(typeId),
        searchText: `${type.label} ${fandom.name} ${fandom.keywords} ${CATEGORY_LABELS[type.cat]}`.toLowerCase()
      });
    });
  });

  return result;
}

const products = buildProducts();
const productMap = new Map(products.map((p) => [p.id, p]));

// =========================================================
// Стан та DOM
// =========================================================
const state = {
  category: "all",
  fandom: "all",
  query: "",
  cart: loadCart(),
  lastOrderText: ""
};

const $ = (id) => document.getElementById(id);

const elements = {
  burgerBtn: $("burger-btn"),
  mainNav: $("main-nav"),
  openCartBtn: $("open-cart-btn"),
  closeCartBtn: $("close-cart-btn"),
  cartCount: $("cart-count"),
  cartBackdrop: $("cart-backdrop"),
  cartDrawer: $("cart-drawer"),
  cartEmpty: $("cart-empty"),
  cartGoCatalog: $("cart-go-catalog"),
  cartItems: $("cart-items"),
  checkoutForm: $("checkout-form"),
  cartTotalPrice: $("cart-total-price"),
  deliveryMethod: $("delivery-method"),
  npAddressGroup: $("np-address-group"),
  npAddress: $("np-address"),
  customerContact: $("customer-contact"),
  contactError: $("contact-error"),
  honeypot: $("website"),
  submitBtn: $("submit-order-btn"),
  orderSuccess: $("order-success"),
  orderBadge: $("order-success-badge"),
  orderText: $("order-success-text"),
  orderPreview: $("order-preview"),
  orderInstagramBtn: $("order-instagram-btn"),
  copyAgainBtn: $("copy-again-btn"),
  newProductsGrid: $("new-products-grid"),
  catalogGrid: $("catalog-grid"),
  catalogCount: $("catalog-count"),
  emptyCatalog: $("empty-catalog"),
  resetFiltersBtn: $("reset-filters-btn"),
  searchInput: $("search-input"),
  searchClear: $("search-clear"),
  filterTabs: $("filter-tabs"),
  fandomTabs: $("fandom-tabs"),
  storesGrid: $("stores-grid"),
  toastContainer: $("toast-container")
};

// =========================================================
// Актуальні ціни з Google Таблиці (необов'язково)
// CSV з двома колонками: id,price
// id може бути типом товару (cards) або повним id (genshin-cards)
// =========================================================
function parseCsvPrices(text) {
  const map = {};
  text.split(/\r?\n/).forEach((line) => {
    const [rawId, rawPrice] = line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
    const price = Number(String(rawPrice ?? "").replace(/\s/g, ""));
    if (rawId && rawId.toLowerCase() !== "id" && Number.isFinite(price) && price >= 0) {
      map[rawId] = price;
    }
  });
  return map;
}

async function loadPriceSheet() {
  if (!CONFIG.PRICE_SHEET_CSV_URL) return;
  try {
    const res = await fetch(CONFIG.PRICE_SHEET_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const map = parseCsvPrices(await res.text());
    let changed = 0;
    products.forEach((p) => {
      const value = map[p.id] ?? map[p.typeId];
      if (value != null && value !== p.price) {
        p.price = value;
        changed += 1;
      }
    });
    if (changed > 0) renderAll();
  } catch (err) {
    console.warn("Не вдалося завантажити таблицю цін, використовую prices.js:", err);
  }
}

// =========================================================
// Рендеринг карток
// =========================================================
function createProductMediaMarkup(product) {
  if (product.image) {
    return `<img src="${esc(product.image)}" alt="${esc(product.title)}" class="product-img" loading="lazy" data-fallback data-emoji="${esc(product.emoji)}" data-label="${esc(product.categoryLabel)}">`;
  }
  return `
    <div class="product-placeholder">
      <span class="placeholder-emoji" aria-hidden="true">${esc(product.emoji)}</span>
      <span class="placeholder-fandom">${esc(product.fandomName)}</span>
    </div>`;
}

function createProductCardHTML(product) {
  const newBadge = product.isNew ? `<span class="badge-new">New</span>` : "";
  return `
    <article class="product-card glass-card">
      <div class="product-media">
        ${createProductMediaMarkup(product)}
        <div class="product-badges">
          <span class="badge-category">${esc(product.categoryLabel)}</span>
          ${newBadge}
        </div>
      </div>
      <div class="product-body">
        <h3 class="product-title">${esc(product.title)}</h3>
        <p class="product-desc">${esc(product.description)}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button type="button" class="add-to-cart-btn" data-add-id="${esc(product.id)}">В кошик</button>
        </div>
      </div>
    </article>`;
}

function renderNewProducts() {
  const items = products.filter((p) => p.isNew).slice(0, 8);
  elements.newProductsGrid.innerHTML = items.map(createProductCardHTML).join("");
}

function getFilteredProducts() {
  const query = state.query.trim().toLowerCase();
  return products.filter((p) => {
    if (state.category !== "all" && p.category !== state.category) return false;
    if (state.fandom !== "all" && p.fandomId !== state.fandom) return false;
    return !query || p.searchText.includes(query);
  });
}

function renderCatalog() {
  const filtered = getFilteredProducts();
  elements.catalogCount.textContent = `Знайдено: ${filtered.length}`;

  if (filtered.length === 0) {
    elements.catalogGrid.innerHTML = "";
    elements.emptyCatalog.hidden = false;
    return;
  }
  elements.emptyCatalog.hidden = true;
  elements.catalogGrid.innerHTML = filtered.map(createProductCardHTML).join("");
}

function renderCategoryTabs() {
  const entries = [["all", "Усі"], ...Object.entries(CATEGORY_LABELS)];
  elements.filterTabs.innerHTML = entries
    .map(([key, label]) => {
      const active = key === state.category;
      return `<button type="button" class="filter-btn${active ? " active" : ""}" data-category="${esc(key)}" role="tab" aria-selected="${active}">${esc(label)}</button>`;
    })
    .join("");
}

function renderFandomTabs() {
  const counts = {};
  products.forEach((p) => {
    counts[p.fandomId] = (counts[p.fandomId] || 0) + 1;
  });

  const chips = [
    { id: "all", emoji: "🌐", name: "Усі фандоми", count: products.length },
    ...FANDOMS.map((f) => ({ id: f.id, emoji: f.emoji, name: f.name, count: counts[f.id] || 0 }))
  ];

  elements.fandomTabs.innerHTML = chips
    .map((c) => {
      const active = c.id === state.fandom;
      return `<button type="button" class="fandom-chip-btn${active ? " active" : ""}" data-fandom="${esc(c.id)}" aria-pressed="${active}">
        <span aria-hidden="true">${esc(c.emoji)}</span>
        <span>${esc(c.name)}</span>
        <span class="fandom-count">${c.count}</span>
      </button>`;
    })
    .join("");
}

function renderStores() {
  elements.storesGrid.innerHTML = stores
    .map(
      (s, i) => `
      <article class="store-card glass-card">
        ${i === 0 ? `<div class="store-badge">Головна точка</div>` : ""}
        <h3 class="store-city">${esc(s.city)}</h3>
        <p class="store-address">${ICON_PIN}<span>${esc(s.address)}</span></p>
        <p class="store-hours">${ICON_CLOCK}<span>${esc(s.hours)}</span></p>
      </article>`
    )
    .join("");
}

function renderDeliveryOptions() {
  const options = [`Нова Пошта (доставка по Україні)`, ...stores.map((s) => `Самовивіз — ${s.city} (${s.address})`)];
  elements.deliveryMethod.innerHTML = options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
}

function syncUrl() {
  const params = new URLSearchParams(window.location.search);
  if (state.fandom === "all") params.delete("fandom");
  else params.set("fandom", state.fandom);
  const qs = params.toString();
  history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash);
}

function renderAll() {
  renderNewProducts();
  renderCatalog();
  renderCart();
}

// =========================================================
// Кошик
// =========================================================
function getCartLines() {
  return state.cart
    .map((item) => ({ item, product: productMap.get(item.id) }))
    .filter((line) => line.product);
}

function getCartTotals() {
  return getCartLines().reduce(
    (acc, { item, product }) => {
      acc.count += item.qty;
      acc.total += product.price * item.qty;
      return acc;
    },
    { count: 0, total: 0 }
  );
}

function updateCartBadge(animate = false) {
  elements.cartCount.textContent = `(${getCartTotals().count})`;
  if (animate) {
    elements.openCartBtn.classList.remove("bump");
    void elements.openCartBtn.offsetWidth;
    elements.openCartBtn.classList.add("bump");
  }
}

function renderCart() {
  const { count, total } = getCartTotals();
  updateCartBadge(false);

  if (count === 0) {
    elements.cartItems.innerHTML = "";
    elements.checkoutForm.hidden = true;
    elements.cartEmpty.hidden = !elements.orderSuccess.hidden;
    return;
  }

  elements.cartEmpty.hidden = true;
  elements.checkoutForm.hidden = false;
  elements.cartTotalPrice.textContent = formatPrice(total);

  elements.cartItems.innerHTML = getCartLines()
    .map(
      ({ item, product }) => `
      <div class="cart-item">
        <div class="cart-item-thumb"><span aria-hidden="true">${esc(product.emoji)}</span></div>
        <div class="cart-item-info">
          <h4 class="cart-item-title">${esc(product.title)}</h4>
          <div class="cart-item-price">${formatPrice(product.price * item.qty)}</div>
        </div>
        <div class="cart-item-controls">
          <div class="qty-box">
            <button type="button" class="qty-btn" data-action="decrease" data-id="${esc(product.id)}" aria-label="Зменшити кількість">−</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="increase" data-id="${esc(product.id)}" aria-label="Збільшити кількість">+</button>
          </div>
          <button type="button" class="remove-item-btn" data-action="remove" data-id="${esc(product.id)}">Видалити</button>
        </div>
      </div>`
    )
    .join("");
}

function addToCart(productId, buttonEl) {
  const product = productMap.get(productId);
  if (!product) return;

  const existing = state.cart.find((i) => i.id === productId);
  if (existing) existing.qty = Math.min(existing.qty + 1, 99);
  else state.cart.push({ id: productId, qty: 1 });

  elements.orderSuccess.hidden = true;
  saveCart();
  renderCart();
  updateCartBadge(true);

  if (buttonEl) {
    buttonEl.textContent = "Додано ✓";
    buttonEl.classList.add("is-added");
    setTimeout(() => {
      buttonEl.textContent = "В кошик";
      buttonEl.classList.remove("is-added");
    }, 1000);
  }
  showToast(`«${product.title}» додано в кошик!`);
}

function changeCartItemQty(productId, delta) {
  const index = state.cart.findIndex((i) => i.id === productId);
  if (index === -1) return;
  state.cart[index].qty = Math.min(state.cart[index].qty + delta, 99);
  if (state.cart[index].qty <= 0) state.cart.splice(index, 1);
  saveCart();
  renderCart();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter((i) => i.id !== productId);
  saveCart();
  renderCart();
}

// =========================================================
// Шухляда кошика та меню
// =========================================================
function openCartDrawer() {
  elements.cartBackdrop.hidden = false;
  elements.cartDrawer.classList.add("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeCartDrawer() {
  elements.cartDrawer.classList.remove("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "true");
  elements.cartBackdrop.hidden = true;
  document.body.classList.remove("no-scroll");
}

function toggleMobileNav(forceClose = false) {
  const isOpen = forceClose ? false : !elements.mainNav.classList.contains("is-open");
  elements.mainNav.classList.toggle("is-open", isOpen);
  elements.burgerBtn.classList.toggle("is-active", isOpen);
  elements.burgerBtn.setAttribute("aria-expanded", String(isOpen));
}

function toggleNovaPoshtaField() {
  elements.npAddressGroup.hidden = !elements.deliveryMethod.value.startsWith("Нова Пошта");
}

// =========================================================
// Замовлення
// =========================================================
function buildOrderText({ contact, deliveryText }) {
  const { total } = getCartTotals();
  const lines = getCartLines().map(
    ({ item, product }, idx) => `${idx + 1}. ${product.title} × ${item.qty} — ${formatPrice(product.price * item.qty)}`
  );
  return [
    "🛒 Замовлення з сайту GeekMarket",
    "",
    "Товари:",
    ...lines,
    "",
    `💰 Разом: ${formatPrice(total)}`,
    `🚚 Отримання: ${deliveryText}`,
    `📞 Контакт: ${contact}`
  ].join("\n");
}

async function sendOrderToTelegram(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(CONFIG.ORDER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function showOrderResult({ sent, orderId, text }) {
  state.lastOrderText = text;
  elements.orderPreview.textContent = text;
  elements.orderSuccess.hidden = false;

  if (sent) {
    elements.orderBadge.textContent = `Замовлення №${orderId} відправлено!`;
    elements.orderText.textContent = "Ми отримали твоє замовлення і скоро зв’яжемось з тобою в Telegram або за номером телефону.";
    elements.orderInstagramBtn.hidden = true;
    elements.copyAgainBtn.hidden = true;
  } else {
    elements.orderBadge.textContent = "Замовлення скопійовано!";
    elements.orderText.textContent = "Ми скопіювали деталі замовлення в буфер обміну. Натисни кнопку нижче та встав текст у повідомлення (Direct) в Instagram.";
    elements.orderInstagramBtn.hidden = false;
    elements.copyAgainBtn.hidden = false;
  }
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  // Антиспам: боти заповнюють приховане поле
  if (elements.honeypot && elements.honeypot.value) return;

  const contact = elements.customerContact.value.trim();
  if (contact.length < 3) {
    elements.contactError.hidden = false;
    elements.customerContact.focus();
    return;
  }
  elements.contactError.hidden = true;

  const delivery = elements.deliveryMethod.value;
  const npAddress = elements.npAddress.value.trim();
  const deliveryText = delivery.startsWith("Нова Пошта") && npAddress ? `${delivery} (${npAddress})` : delivery;
  const { total } = getCartTotals();
  const text = buildOrderText({ contact, deliveryText });

  const payload = {
    contact,
    delivery: deliveryText,
    total,
    items: getCartLines().map(({ item, product }) => ({
      id: product.id,
      title: product.title,
      price: product.price,
      qty: item.qty
    }))
  };

  elements.submitBtn.disabled = true;
  const originalLabel = elements.submitBtn.textContent;
  elements.submitBtn.textContent = "Відправляємо…";

  let sent = false;
  let orderId = "";

  if (CONFIG.ORDER_ENDPOINT) {
    try {
      const data = await sendOrderToTelegram(payload);
      sent = true;
      orderId = data.orderId || "";
    } catch (err) {
      console.warn("Не вдалося відправити в Telegram, пробуємо копіювання:", err);
      showToast("Не вдалося відправити, скопіюємо замовлення для Instagram");
    }
  }

  if (!sent) await copyToClipboard(text);

  state.cart = [];
  saveCart();
  showOrderResult({ sent, orderId, text });
  renderCart();
  updateCartBadge(false);

  elements.submitBtn.disabled = false;
  elements.submitBtn.textContent = originalLabel;
  showToast(sent ? "Замовлення відправлено!" : "Замовлення скопійовано!");
}

// =========================================================
// Події
// =========================================================
function bindEvents() {
  elements.burgerBtn.addEventListener("click", () => toggleMobileNav());
  elements.mainNav.addEventListener("click", (e) => {
    if (e.target.classList.contains("nav-link")) toggleMobileNav(true);
  });

  elements.openCartBtn.addEventListener("click", openCartDrawer);
  elements.closeCartBtn.addEventListener("click", closeCartDrawer);
  elements.cartBackdrop.addEventListener("click", closeCartDrawer);
  elements.cartGoCatalog.addEventListener("click", () => {
    closeCartDrawer();
    $("catalog").scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCartDrawer();
      toggleMobileNav(true);
    }
  });

  // Додавання в кошик (делегування)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-id]");
    if (btn) addToCart(btn.dataset.addId, btn);
  });

  // Якщо фото товару не знайшлось, показуємо заглушку
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img && img.tagName === "IMG" && img.hasAttribute("data-fallback")) {
        const box = document.createElement("div");
        box.className = "product-placeholder";
        box.innerHTML = `<span class="placeholder-emoji" aria-hidden="true">${esc(img.dataset.emoji)}</span><span class="placeholder-fandom">${esc(img.dataset.label)}</span>`;
        img.replaceWith(box);
      }
    },
    true
  );

  elements.cartItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === "increase") changeCartItemQty(id, 1);
    if (btn.dataset.action === "decrease") changeCartItemQty(id, -1);
    if (btn.dataset.action === "remove") removeCartItem(id);
  });

  // Категорії
  elements.filterTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.category = btn.dataset.category;
    renderCategoryTabs();
    renderCatalog();
  });

  // Фандоми
  elements.fandomTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fandom]");
    if (!btn) return;
    state.fandom = btn.dataset.fandom;
    renderFandomTabs();
    renderCatalog();
    syncUrl();
  });

  // Пошук
  elements.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    elements.searchClear.hidden = state.query.length === 0;
    renderCatalog();
  });

  elements.searchClear.addEventListener("click", () => {
    state.query = "";
    elements.searchInput.value = "";
    elements.searchClear.hidden = true;
    elements.searchInput.focus();
    renderCatalog();
  });

  elements.resetFiltersBtn.addEventListener("click", () => {
    state.category = "all";
    state.fandom = "all";
    state.query = "";
    elements.searchInput.value = "";
    elements.searchClear.hidden = true;
    renderCategoryTabs();
    renderFandomTabs();
    renderCatalog();
    syncUrl();
  });

  elements.deliveryMethod.addEventListener("change", toggleNovaPoshtaField);
  elements.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

  elements.copyAgainBtn.addEventListener("click", async () => {
    if (!state.lastOrderText) return;
    await copyToClipboard(state.lastOrderText);
    showToast("Замовлення скопійовано!");
  });
}

// =========================================================
// Ініціалізація
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  // Початковий фандом із посилання: ?fandom=genshin
  const fromUrl = new URLSearchParams(window.location.search).get("fandom");
  if (fromUrl && FANDOMS.some((f) => f.id === fromUrl)) state.fandom = fromUrl;

  elements.orderInstagramBtn.href = CONFIG.INSTAGRAM_URL;

  renderStores();
  renderDeliveryOptions();
  renderCategoryTabs();
  renderFandomTabs();
  renderAll();
  toggleNovaPoshtaField();
  bindEvents();
  loadPriceSheet();

  if (fromUrl && state.fandom === fromUrl) {
    $("catalog").scrollIntoView();
  }
});
