/* =========================================================
   GEEKMARKET — каталог, кілька фото, новорічна тема, адмінка, Telegram
   Підключати ПІСЛЯ prices.js та products.js
   ========================================================= */

const CONFIG = {
  ORDER_ENDPOINT: "https://geekmarket-orders.sviderskiidima26.workers.dev",
  PRICE_SHEET_CSV_URL: "",
  INSTAGRAM_URL: "https://www.instagram.com/geek.market.ua/",
  USE_IMAGES: false,

  SUPABASE_URL: "https://azgfopwvlxpamvqhjkgw.supabase.co",
  SUPABASE_KEY: "sb_publishable_QCovSporGcvVyHH70EYjAA_7pSM9n4T",
  STORAGE_BUCKET: "product-images"
};

const CART_STORAGE_KEY = "geekmarket_cart_v2";
const SEED_MARKER_ID = "__seeded__";
const MAX_PRODUCT_PHOTOS = 8;

// Чіткі SVG-іконки
const ICON_PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
const ICON_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
const ICON_LOCK = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`;
const ICON_CHECK = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const ICON_EDIT = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
const ICON_TRASH = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`;
const ICON_GLOBE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;

const EMOJI_GIFT = "\u{1F381}";
const EMOJI_GEAR = "\u2699\uFE0F";

const supabaseClient =
  window.supabase && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY
    ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY)
    : null;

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

function parseProductImages(raw) {
  if (!raw) return [];
  const str = String(raw).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      return Array.isArray(parsed) ? parsed.map((u) => String(u).trim()).filter(Boolean) : [];
    } catch (err) {
      return [];
    }
  }
  return [str];
}

function serializeProductImages(images) {
  const clean = (images || []).map((u) => String(u).trim()).filter(Boolean);
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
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
      /* запасний спосіб */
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
// Новорічні ефекти (гірлянда та сніг)
// =========================================================
function initFestiveEffects() {
  if (elements.garlandStrip) {
    const bulbCount = window.innerWidth < 600 ? 18 : 34;
    elements.garlandStrip.innerHTML = Array.from({ length: bulbCount })
      .map(() => `<span class="garland-bulb"></span>`)
      .join("");
  }

  if (elements.snowLayer) {
    const flakeCount = window.innerWidth < 600 ? 18 : 30;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < flakeCount; i += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      const size = (Math.random() * 4 + 3).toFixed(1);
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      flake.style.opacity = (Math.random() * 0.55 + 0.25).toFixed(2);
      flake.style.animationDuration = `${(Math.random() * 8 + 7).toFixed(1)}s`;
      flake.style.animationDelay = `-${(Math.random() * 12).toFixed(1)}s`;
      flake.style.setProperty("--drift", `${Math.round(Math.random() * 40 - 20)}px`);
      fragment.appendChild(flake);
    }
    elements.snowLayer.appendChild(fragment);
  }
}

// =========================================================
// Збірка каталогу (шаблон з products.js + база Supabase)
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

      const img = CONFIG.USE_IMAGES ? `img/${fandom.id}-${typeId}.jpg` : "";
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
        images: img ? [img] : [],
        image: img,
        isNew: (fandom.new || []).includes(typeId),
        searchText: `${type.label} ${fandom.name} ${fandom.keywords} ${CATEGORY_LABELS[type.cat]}`.toLowerCase(),
        fromDb: false
      });
    });
  });

  return result;
}

const templateProducts = buildProducts();
let products = [...templateProducts];
let productMap = new Map(products.map((p) => [p.id, p]));

function rebuildProductMap() {
  productMap = new Map(products.map((p) => [p.id, p]));
}

function mapDbRowToProduct(row) {
  const fandomObj = FANDOMS.find((f) => f.id === row.fandom_id);
  const fandomKeywords = fandomObj ? fandomObj.keywords : "";
  const categoryLabel = CATEGORY_LABELS[row.category] || row.category;
  const images = parseProductImages(row.image_url);

  return {
    id: row.id,
    typeId: row.id,
    fandomId: row.fandom_id,
    fandomName: row.fandom_name || (fandomObj ? fandomObj.name : row.fandom_id),
    title: row.title,
    description: row.description || "",
    price: Number(row.price) || 0,
    category: row.category,
    categoryLabel,
    emoji: row.emoji || (fandomObj ? fandomObj.emoji : EMOJI_GIFT),
    images,
    image: images[0] || "",
    isNew: Boolean(row.is_new),
    searchText: `${row.title} ${row.fandom_name} ${fandomKeywords} ${row.description || ""} ${categoryLabel}`.toLowerCase(),
    fromDb: true
  };
}

// =========================================================
// Стан та DOM
// =========================================================
const state = {
  category: "all",
  fandom: "all",
  query: "",
  cart: loadCart(),
  lastOrderText: "",
  isAdmin: false,
  isSeeded: false,
  tgUser: null,
  adminPhotos: [],
  removedDbImages: []
};

const $ = (id) => document.getElementById(id);

const elements = {
  snowLayer: $("snow-layer"),
  garlandStrip: $("garland-strip"),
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
  toastContainer: $("toast-container"),

  // Адмінка
  openAdminBtn: $("open-admin-btn"),
  adminBar: $("admin-bar"),
  adminAddBtn: $("admin-add-btn"),
  adminLogoutBtn: $("admin-logout-btn"),
  adminModalBackdrop: $("admin-modal-backdrop"),
  closeAdminModal: $("close-admin-modal"),
  adminModalTitle: $("admin-modal-title"),
  adminLoginForm: $("admin-login-form"),
  adminEmail: $("admin-email"),
  adminPassword: $("admin-password"),
  adminLoginError: $("admin-login-error"),
  adminLoginSubmit: $("admin-login-submit"),
  adminProductForm: $("admin-product-form"),
  adminProdId: $("admin-prod-id"),
  adminProdTitle: $("admin-prod-title"),
  adminProdFandom: $("admin-prod-fandom"),
  adminProdCategory: $("admin-prod-category"),
  adminProdPrice: $("admin-prod-price"),
  adminProdEmoji: $("admin-prod-emoji"),
  adminProdDesc: $("admin-prod-desc"),
  adminProdFile: $("admin-prod-file"),
  uploadPreviewGrid: $("upload-preview-grid"),
  adminProdNew: $("admin-prod-new"),
  adminProdError: $("admin-prod-error"),
  adminProdSubmit: $("admin-prod-submit")
};

// =========================================================
// Завантаження товарів з Supabase + Google Таблиця (опціонально)
// =========================================================
async function loadSupabaseProducts() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!Array.isArray(data)) return;

    state.isSeeded = data.some((row) => row.id === SEED_MARKER_ID);
    const dbProducts = data.filter((row) => row.id !== SEED_MARKER_ID).map(mapDbRowToProduct);

    if (state.isSeeded) {
      products = dbProducts;
    } else {
      const dbIds = new Set(dbProducts.map((p) => p.id));
      const remainingTemplate = templateProducts.filter((p) => !dbIds.has(p.id));
      products = [...dbProducts, ...remainingTemplate];
    }

    rebuildProductMap();
    renderFandomTabs();
    renderAll();
  } catch (err) {
    console.warn("Помилка завантаження товарів з Supabase:", err);
  }
}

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
      if (p.fromDb) return;
      const value = map[p.id] ?? map[p.typeId];
      if (value != null && value !== p.price) {
        p.price = value;
        changed += 1;
      }
    });
    if (changed > 0) renderAll();
  } catch (err) {
    console.warn("Не вдалося завантажити таблицю цін:", err);
  }
}

// =========================================================
// Рендеринг карток та галереї
// =========================================================
function createProductMediaMarkup(product) {
  const images = product.images || [];
  if (images.length === 0) {
    return `
      <div class="product-placeholder">
        <span class="placeholder-emoji" aria-hidden="true">${esc(product.emoji)}</span>
        <span class="placeholder-fandom">${esc(product.fandomName)}</span>
      </div>`;
  }

  if (images.length === 1) {
    return `<img src="${esc(images[0])}" alt="${esc(product.title)}" class="product-img" loading="lazy" data-fallback data-emoji="${esc(product.emoji)}" data-label="${esc(product.categoryLabel)}">`;
  }

  const dots = images
    .map(
      (_, idx) =>
        `<button type="button" class="gallery-dot${idx === 0 ? " active" : ""}" data-gallery-dot="${esc(product.id)}" data-index="${idx}" aria-label="Фото ${idx + 1}"></button>`
    )
    .join("");

  return `
    <div class="product-gallery" data-gallery-id="${esc(product.id)}" data-index="0">
      <img src="${esc(images[0])}" alt="${esc(product.title)}" class="product-img" loading="lazy" data-fallback data-emoji="${esc(product.emoji)}" data-label="${esc(product.categoryLabel)}">
      <button type="button" class="gallery-nav prev" data-gallery-prev="${esc(product.id)}" aria-label="Попереднє фото">&#8249;</button>
      <button type="button" class="gallery-nav next" data-gallery-next="${esc(product.id)}" aria-label="Наступне фото">&#8250;</button>
      <div class="gallery-dots">${dots}</div>
    </div>`;
}

function setGallerySlide(galleryEl, targetIndex) {
  if (!galleryEl) return;
  const product = productMap.get(galleryEl.dataset.galleryId);
  if (!product || !product.images || product.images.length < 2) return;

  const total = product.images.length;
  const safeIndex = ((targetIndex % total) + total) % total;
  galleryEl.dataset.index = String(safeIndex);

  const img = galleryEl.querySelector(".product-img");
  if (img) img.src = product.images[safeIndex];

  galleryEl.querySelectorAll(".gallery-dot").forEach((dot, idx) => {
    dot.classList.toggle("active", idx === safeIndex);
  });
}

function createProductCardHTML(product) {
  const newBadge = product.isNew ? `<span class="badge-new">New</span>` : "";
  const adminActions = state.isAdmin
    ? `<div class="product-admin-actions">
         <button type="button" class="card-admin-btn edit" data-edit-id="${esc(product.id)}" title="Редагувати товар" aria-label="Редагувати">${ICON_EDIT}</button>
         <button type="button" class="card-admin-btn delete" data-delete-id="${esc(product.id)}" title="Видалити товар" aria-label="Видалити">${ICON_TRASH}</button>
       </div>`
    : "";

  return `
    <article class="product-card glass-card">
      <div class="product-media">
        ${createProductMediaMarkup(product)}
        <div class="product-badges">
          <span class="badge-category">${esc(product.categoryLabel)}</span>
          ${newBadge}
        </div>
        ${adminActions}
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
    { id: "all", iconHtml: ICON_GLOBE, name: "Усі фандоми", count: products.length },
    ...FANDOMS.map((f) => ({ id: f.id, emoji: f.emoji, name: f.name, count: counts[f.id] || 0 }))
  ];

  elements.fandomTabs.innerHTML = chips
    .map((c) => {
      const active = c.id === state.fandom;
      const iconPart = c.iconHtml ? c.iconHtml : esc(c.emoji);
      return `<button type="button" class="fandom-chip-btn${active ? " active" : ""}" data-fandom="${esc(c.id)}" aria-pressed="${active}">
        <span aria-hidden="true" style="display:inline-flex;align-items:center">${iconPart}</span>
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
    .map(({ item, product }) => {
      const thumb = product.image
        ? `<img src="${esc(product.image)}" alt="${esc(product.title)}">`
        : `<span aria-hidden="true">${esc(product.emoji)}</span>`;

      return `
      <div class="cart-item">
        <div class="cart-item-thumb">${thumb}</div>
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
      </div>`;
    })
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
    buttonEl.textContent = "Додано \u2713";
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
// Адмін-панель (вхід, додавання, редагування, кілька фото)
// =========================================================
function populateAdminSelects() {
  elements.adminProdFandom.innerHTML = FANDOMS.map(
    (f) => `<option value="${esc(f.id)}">${esc(f.emoji)} ${esc(f.name)}</option>`
  ).join("");

  elements.adminProdCategory.innerHTML = Object.entries(CATEGORY_LABELS)
    .map(([key, label]) => `<option value="${esc(key)}">${esc(label)}</option>`)
    .join("");
}

function updateAdminUI(isAdmin) {
  state.isAdmin = Boolean(isAdmin);
  elements.adminBar.hidden = !state.isAdmin;
  elements.openAdminBtn.classList.toggle("is-logged-in", state.isAdmin);
  elements.openAdminBtn.innerHTML = state.isAdmin
    ? `${ICON_CHECK}<span class="header-admin-text">Власник<span class="header-admin-brand"> GeekMarket</span></span>`
    : `${ICON_LOCK}<span class="header-admin-text">Тільки для власників<span class="header-admin-brand"> GeekMarket</span></span>`;
  renderAll();
}

async function initAdminAuth() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  updateAdminUI(Boolean(data?.session));

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateAdminUI(Boolean(session));
  });
}

function clearAdminPhotoObjects() {
  state.adminPhotos.forEach((p) => {
    if (p.file && p.previewUrl) URL.revokeObjectURL(p.previewUrl);
  });
  state.adminPhotos = [];
  state.removedDbImages = [];
}

function renderAdminGalleryPreview() {
  if (state.adminPhotos.length === 0) {
    elements.uploadPreviewGrid.innerHTML = "";
    elements.uploadPreviewGrid.hidden = true;
    return;
  }

  elements.uploadPreviewGrid.hidden = false;
  elements.uploadPreviewGrid.innerHTML = state.adminPhotos
    .map(
      (item, idx) => `
      <div class="upload-thumb-item">
        <img src="${esc(item.previewUrl)}" alt="Фото ${idx + 1}">
        <span class="upload-thumb-num">${idx + 1}</span>
        <button type="button" class="upload-thumb-remove" data-remove-photo-idx="${idx}" title="Прибрати фото" aria-label="Прибрати фото">&times;</button>
      </div>`
    )
    .join("");
}

function openAdminModal(mode = "login", product = null) {
  elements.adminLoginError.hidden = true;
  elements.adminProdError.hidden = true;
  elements.adminModalBackdrop.hidden = false;
  document.body.classList.add("no-scroll");

  if (mode === "login" || !state.isAdmin) {
    elements.adminModalTitle.textContent = "Тільки для власників GeekMarket";
    elements.adminLoginForm.hidden = false;
    elements.adminProductForm.hidden = true;
    return;
  }

  elements.adminLoginForm.hidden = true;
  elements.adminProductForm.hidden = false;
  elements.adminProdFile.value = "";
  clearAdminPhotoObjects();

  if (product) {
    elements.adminModalTitle.textContent = "Редагувати товар";
    elements.adminProdId.value = product.id;
    elements.adminProdTitle.value = product.title;
    elements.adminProdFandom.value = product.fandomId;
    elements.adminProdCategory.value = product.category;
    elements.adminProdPrice.value = product.price;
    elements.adminProdEmoji.value = product.emoji || EMOJI_GIFT;
    elements.adminProdDesc.value = product.description || "";
    elements.adminProdNew.checked = Boolean(product.isNew);
    elements.adminProdSubmit.textContent = "Зберегти зміни";

    state.adminPhotos = (product.images || []).map((url) => ({ url, previewUrl: url }));
  } else {
    elements.adminModalTitle.textContent = "Новий товар";
    elements.adminProdId.value = "";
    elements.adminProdTitle.value = "";
    elements.adminProdFandom.value = state.fandom !== "all" ? state.fandom : "genshin";
    elements.adminProdCategory.value = state.category !== "all" ? state.category : "figures";
    elements.adminProdPrice.value = "";
    elements.adminProdEmoji.value = EMOJI_GIFT;
    elements.adminProdDesc.value = "";
    elements.adminProdNew.checked = true;
    elements.adminProdSubmit.textContent = "Опублікувати товар";
  }

  renderAdminGalleryPreview();
}

function closeAdminModal() {
  clearAdminPhotoObjects();
  elements.adminModalBackdrop.hidden = true;
  document.body.classList.remove("no-scroll");
}

async function seedTemplatesToDb(excludeId = null) {
  if (!supabaseClient || state.isSeeded) return;
  const rows = templateProducts
    .filter((p) => p.id !== excludeId)
    .map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      fandom_id: p.fandomId,
      fandom_name: p.fandomName,
      category: p.category,
      emoji: p.emoji,
      image_url: serializeProductImages(p.images),
      is_new: p.isNew
    }));

  rows.push({
    id: SEED_MARKER_ID,
    title: "System seed marker",
    description: "",
    price: 0,
    fandom_id: "_sys",
    fandom_name: "_sys",
    category: "_sys",
    emoji: EMOJI_GEAR,
    image_url: "",
    is_new: false
  });

  const { error } = await supabaseClient
    .from("products")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true });

  if (error) throw error;
  state.isSeeded = true;
}

async function uploadProductImage(file) {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error(`Файл «${file.name}» занадто великий (макс. 5 МБ).`);
  }
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabaseClient.storage
    .from(CONFIG.STORAGE_BUCKET)
    .upload(filePath, file, { cacheControl: "3600", upsert: false, contentType: file.type });

  if (uploadError) throw uploadError;

  const { data } = supabaseClient.storage.from(CONFIG.STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

async function removeStorageFiles(urls) {
  if (!supabaseClient || !Array.isArray(urls) || urls.length === 0) return;
  const marker = `/${CONFIG.STORAGE_BUCKET}/`;
  const paths = urls
    .filter((u) => typeof u === "string" && u.includes(marker))
    .map((u) => u.split(marker)[1])
    .filter(Boolean);

  if (paths.length > 0) {
    await supabaseClient.storage.from(CONFIG.STORAGE_BUCKET).remove(paths).catch(() => {});
  }
}

async function deleteProductById(productId) {
  if (!supabaseClient || !state.isAdmin) return;
  const product = productMap.get(productId);
  if (!product) return;
  if (!confirm(`Видалити «${product.title}»?`)) return;

  try {
    if (!state.isSeeded) {
      await seedTemplatesToDb(productId);
    }

    const { error } = await supabaseClient.from("products").delete().eq("id", productId);
    if (error) throw error;

    await removeStorageFiles(product.images);
    await loadSupabaseProducts();
    showToast("Товар видалено!");
  } catch (err) {
    showToast(`Помилка видалення: ${err.message}`);
  }
}

async function handleAdminLogin(event) {
  event.preventDefault();
  if (!supabaseClient) return;

  elements.adminLoginError.hidden = true;
  elements.adminLoginSubmit.disabled = true;
  elements.adminLoginSubmit.textContent = "Входимо…";

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email: elements.adminEmail.value.trim(),
      password: elements.adminPassword.value
    });
    if (error) throw error;

    elements.adminPassword.value = "";
    showToast("Вітаємо, власнику!");
    openAdminModal("add");
  } catch (err) {
    elements.adminLoginError.textContent = "Невірний email або пароль.";
    elements.adminLoginError.hidden = false;
  } finally {
    elements.adminLoginSubmit.disabled = false;
    elements.adminLoginSubmit.textContent = "Увійти";
  }
}

async function handleAdminProductSubmit(event) {
  event.preventDefault();
  if (!supabaseClient || !state.isAdmin) return;

  elements.adminProdError.hidden = true;
  const title = elements.adminProdTitle.value.trim();
  const price = Number(elements.adminProdPrice.value);
  const fandomId = elements.adminProdFandom.value;
  const fandomObj = FANDOMS.find((f) => f.id === fandomId);
  const category = elements.adminProdCategory.value;

  if (!title || !Number.isFinite(price) || price < 0) {
    elements.adminProdError.textContent = "Перевір назву та коректну ціну.";
    elements.adminProdError.hidden = false;
    return;
  }

  elements.adminProdSubmit.disabled = true;
  const origBtnText = elements.adminProdSubmit.textContent;
  elements.adminProdSubmit.textContent = "Завантажуємо…";

  try {
    const finalUrls = [];
    for (const item of state.adminPhotos) {
      if (item.file) {
        const uploadedUrl = await uploadProductImage(item.file);
        finalUrls.push(uploadedUrl);
      } else if (item.url) {
        finalUrls.push(item.url);
      }
    }

    const editingId = elements.adminProdId.value.trim();
    const id = editingId || `${fandomId}-${Date.now().toString(36)}`;

    const row = {
      id,
      title,
      description: elements.adminProdDesc.value.trim(),
      price: Math.round(price),
      fandom_id: fandomId,
      fandom_name: fandomObj ? fandomObj.name : fandomId,
      category,
      emoji: elements.adminProdEmoji.value.trim() || (fandomObj ? fandomObj.emoji : EMOJI_GIFT),
      image_url: serializeProductImages(finalUrls),
      is_new: elements.adminProdNew.checked
    };

    const { error } = await supabaseClient.from("products").upsert([row], { onConflict: "id" });
    if (error) throw error;

    await removeStorageFiles(state.removedDbImages);
    await loadSupabaseProducts();
    closeAdminModal();
    showToast(editingId ? "Товар оновлено!" : "Товар додано на сайт!");
  } catch (err) {
    elements.adminProdError.textContent = err.message || "Помилка збереження товару.";
    elements.adminProdError.hidden = false;
  } finally {
    elements.adminProdSubmit.disabled = false;
    elements.adminProdSubmit.textContent = origBtnText;
  }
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
// Telegram Mini App інтеграція
// =========================================================
function initTelegramMiniApp() {
  const tg = window.Telegram && window.Telegram.WebApp;
  if (!tg || !tg.initData) return;

  tg.ready();
  tg.expand();

  const user = tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (user) {
    state.tgUser = {
      id: user.id,
      username: user.username || "",
      firstName: user.first_name || ""
    };

    if (!elements.customerContact.value.trim()) {
      elements.customerContact.value = user.username
        ? `@${user.username}`
        : `${user.first_name || "Telegram"} (ID: ${user.id})`;
    }
  }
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
    "\u{1F6D2} Замовлення з сайту GeekMarket",
    "",
    "Товари:",
    ...lines,
    "",
    `\u{1F4B0} Разом: ${formatPrice(total)}`,
    `\u{1F69A} Отримання: ${deliveryText}`,
    `\u{1F4DE} Контакт: ${contact}`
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
    source: state.tgUser ? "telegram_mini_app" : "website",
    tgUser: state.tgUser,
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
      console.warn("Не вдалося відправити в Telegram, копіюємо текст:", err);
      showToast("Не вдалося відправити автоматично, скопіюємо для Instagram");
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
      closeAdminModal();
      toggleMobileNav(true);
    }
  });

  // Кліки по картках та галереї фото
  document.addEventListener("click", (e) => {
    const prevBtn = e.target.closest("[data-gallery-prev]");
    if (prevBtn) {
      const gallery = prevBtn.closest(".product-gallery");
      const current = Number(gallery?.dataset.index || 0);
      setGallerySlide(gallery, current - 1);
      return;
    }

    const nextBtn = e.target.closest("[data-gallery-next]");
    if (nextBtn) {
      const gallery = nextBtn.closest(".product-gallery");
      const current = Number(gallery?.dataset.index || 0);
      setGallerySlide(gallery, current + 1);
      return;
    }

    const dotBtn = e.target.closest("[data-gallery-dot]");
    if (dotBtn) {
      const gallery = dotBtn.closest(".product-gallery");
      setGallerySlide(gallery, Number(dotBtn.dataset.index || 0));
      return;
    }

    const addBtn = e.target.closest("[data-add-id]");
    if (addBtn) {
      addToCart(addBtn.dataset.addId, addBtn);
      return;
    }

    const editBtn = e.target.closest("[data-edit-id]");
    if (editBtn && state.isAdmin) {
      const product = productMap.get(editBtn.dataset.editId);
      if (product) openAdminModal("edit", product);
      return;
    }

    const deleteBtn = e.target.closest("[data-delete-id]");
    if (deleteBtn && state.isAdmin) {
      deleteProductById(deleteBtn.dataset.deleteId);
    }
  });

  // Свайп пальцем по галереї фото на телефоні
  let touchStartX = 0;
  let touchGallery = null;
  document.addEventListener("touchstart", (e) => {
    const gallery = e.target.closest(".product-gallery");
    if (!gallery || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchGallery = gallery;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    if (!touchGallery || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 35) {
      const current = Number(touchGallery.dataset.index || 0);
      setGallerySlide(touchGallery, dx < 0 ? current + 1 : current - 1);
    }
    touchGallery = null;
  }, { passive: true });

  // Заглушка при помилці завантаження фото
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

  elements.filterTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.category = btn.dataset.category;
    renderCategoryTabs();
    renderCatalog();
  });

  elements.fandomTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fandom]");
    if (!btn) return;
    state.fandom = btn.dataset.fandom;
    renderFandomTabs();
    renderCatalog();
    syncUrl();
  });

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

  // Події адмін-панелі
  elements.openAdminBtn.addEventListener("click", () => {
    openAdminModal(state.isAdmin ? "add" : "login");
  });

  elements.adminAddBtn.addEventListener("click", () => openAdminModal("add"));

  elements.adminLogoutBtn.addEventListener("click", async () => {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
    showToast("Ти вийшов з адмінки");
  });

  elements.closeAdminModal.addEventListener("click", closeAdminModal);
  elements.adminModalBackdrop.addEventListener("click", (e) => {
    if (e.target === elements.adminModalBackdrop) closeAdminModal();
  });

  elements.adminLoginForm.addEventListener("submit", handleAdminLogin);
  elements.adminProductForm.addEventListener("submit", handleAdminProductSubmit);

  // Додавання кількох фото в адмінці
  elements.adminProdFile.addEventListener("change", () => {
    const files = Array.from(elements.adminProdFile.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      if (state.adminPhotos.length >= MAX_PRODUCT_PHOTOS) {
        showToast(`Максимум ${MAX_PRODUCT_PHOTOS} фото на один товар`);
        break;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast(`Файл «${file.name}» більший за 5 МБ`);
        continue;
      }
      state.adminPhotos.push({
        file,
        previewUrl: URL.createObjectURL(file)
      });
    }

    elements.adminProdFile.value = "";
    renderAdminGalleryPreview();
  });

  // Видалення одного фото з прев'ю в адмінці
  elements.uploadPreviewGrid.addEventListener("click", (e) => {
    const removeBtn = e.target.closest("[data-remove-photo-idx]");
    if (!removeBtn) return;

    const idx = Number(removeBtn.dataset.removePhotoIdx);
    const removed = state.adminPhotos[idx];
    if (!removed) return;

    if (removed.file && removed.previewUrl) {
      URL.revokeObjectURL(removed.previewUrl);
    } else if (removed.url) {
      state.removedDbImages.push(removed.url);
    }

    state.adminPhotos.splice(idx, 1);
    renderAdminGalleryPreview();
  });
}

// =========================================================
// Ініціалізація
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const fromUrl = new URLSearchParams(window.location.search).get("fandom");
  if (fromUrl && FANDOMS.some((f) => f.id === fromUrl)) state.fandom = fromUrl;

  elements.orderInstagramBtn.href = CONFIG.INSTAGRAM_URL;

  initFestiveEffects();
  populateAdminSelects();
  renderStores();
  renderDeliveryOptions();
  renderCategoryTabs();
  renderFandomTabs();
  renderAll();
  toggleNovaPoshtaField();
  bindEvents();
  initTelegramMiniApp();
  initAdminAuth();
  loadSupabaseProducts();
  loadPriceSheet();

  if (fromUrl && state.fandom === fromUrl) {
    $("catalog").scrollIntoView();
  }
});