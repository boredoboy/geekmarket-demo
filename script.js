/* =========================================================
   GEEKMARKET — Логіка каталогу, пошуку, кошика та замовлення
   ========================================================= */

/**
 * Масив товарів.
 * Щоб додати фото з папки img/, впиши шлях у поле image, наприклад: "img/gojo.jpg".
 * Якщо image порожнє (""), автоматично рендериться стильна кібер-заглушка з емодзі.
 */
const products = [
  {
    id: 1,
    title: "Фігурка Годжо Сатору (Jujutsu Kaisen)",
    price: 1490,
    categories: ["figures", "anime"],
    categoryLabel: "Фігурки",
    fandom: "Магічна битва Jujutsu Kaisen Годжо Сатору аніме",
    description: "Деталізована колекційна фігурка найсильнішого мага заввишки 21 см.",
    emoji: "???",
    image: "",
    isNew: true
  },
  {
    id: 2,
    title: "Фігурка Райден Сьоґун (Genshin Impact)",
    price: 1650,
    categories: ["figures", "games"],
    categoryLabel: "Фігурки",
    fandom: "Genshin Impact Геншин Імпакт Райден Інадзума ігри",
    description: "Ефектна фігурка Електро Архонта з катаною Мусо но Хітотачі.",
    emoji: "?",
    image: "",
    isNew: true
  },
  {
    id: 3,
    title: "Дакімакура Незуко Камадо (150?50 см)",
    price: 980,
    categories: ["anime"],
    categoryLabel: "Аніме",
    fandom: "Клинок, що знищує демонів Demon Slayer Незуко Танджиро аніме",
    description: "Двостороння м’яка наволочка з приємного габардину, яскравий друк.",
    emoji: "??",
    image: "",
    isNew: false
  },
  {
    id: 4,
    title: "Манґа «Людина-бензопила» Том 1",
    price: 320,
    categories: ["anime"],
    categoryLabel: "Аніме",
    fandom: "Людина бензопила Chainsaw Man Денджі Почіта манга аніме",
    description: "Перший том культової історії про Денджі з якісною палітуркою.",
    emoji: "??",
    image: "",
    isNew: true
  },
  {
    id: 5,
    title: "Набір значків Cyberpunk: Edgerunners",
    price: 260,
    categories: ["games", "accessories"],
    categoryLabel: "Аксесуари та значки",
    fandom: "Cyberpunk 2077 Edgerunners Кіберпанк Девід Люсі Ребекка ігри значки",
    description: "Комплект із 4 металевих пінів з неоновим покриттям на рюкзак чи худі.",
    emoji: "??",
    image: "",
    isNew: true
  },
  {
    id: 6,
    title: "Плюшевий Почіта (Chainsaw Man, 25 см)",
    price: 590,
    categories: ["anime", "accessories"],
    categoryLabel: "Аніме",
    fandom: "Людина бензопила Chainsaw Man Почіта іграшка аніме",
    description: "Неймовірно м’який демон-бензопила, який прикрасить твоє ліжко чи стіл.",
    emoji: "??",
    image: "",
    isNew: false
  },
  {
    id: 7,
    title: "Пов’язка шинобі Конохи (Наруто)",
    price: 240,
    categories: ["anime", "accessories"],
    categoryLabel: "Аксесуари та значки",
    fandom: "Наруто Naruto Шиппуден Коноха Саске Ітачі аніме аксесуари",
    description: "Металева пластина з гравіюванням Прихованого Листа на щільній тканині.",
    emoji: "??",
    image: "",
    isNew: false
  },
  {
    id: 8,
    title: "Акриловий стенд Ху Тао (Genshin Impact)",
    price: 310,
    categories: ["games", "accessories"],
    categoryLabel: "Ігри",
    fandom: "Genshin Impact Геншин Ху Тао Лі Юе ігри стенд",
    description: "Стильна двошарова акрилова фігурка для робочого столу або полиці.",
    emoji: "??",
    image: "",
    isNew: false
  },
  {
    id: 9,
    title: "Фігурка Монкі Д. Луффі Gear 5 (One Piece)",
    price: 1580,
    categories: ["figures", "anime"],
    categoryLabel: "Фігурки",
    fandom: "One Piece Ван Піс Луффі Gear 5 аніме фігурка",
    description: "Динамічна фігурка капітана Солом’яного Капелюха у 5-му гірі.",
    emoji: "?????",
    image: "",
    isNew: false
  },
  {
    id: 10,
    title: "Брелок «Око Бога» (Genshin Impact)",
    price: 190,
    categories: ["games", "accessories"],
    categoryLabel: "Аксесуари та значки",
    fandom: "Genshin Impact Геншин Імпакт Око Бога брелок ігри",
    description: "Металевий брелок, що світиться в темряві. Піро, Кріо або Анемо на вибір.",
    emoji: "??",
    image: "",
    isNew: false
  }
];

const CART_STORAGE_KEY = "geekmarket_cart_v1";

// Стан застосунку
const state = {
  activeCategory: "all",
  searchQuery: "",
  cart: loadCart(),
  lastOrderText: ""
};

// DOM-елементи
const elements = {
  burgerBtn: document.getElementById("burger-btn"),
  mainNav: document.getElementById("main-nav"),
  openCartBtn: document.getElementById("open-cart-btn"),
  closeCartBtn: document.getElementById("close-cart-btn"),
  cartCount: document.getElementById("cart-count"),
  cartBackdrop: document.getElementById("cart-backdrop"),
  cartDrawer: document.getElementById("cart-drawer"),
  cartEmpty: document.getElementById("cart-empty"),
  cartGoCatalog: document.getElementById("cart-go-catalog"),
  cartItems: document.getElementById("cart-items"),
  checkoutForm: document.getElementById("checkout-form"),
  cartTotalPrice: document.getElementById("cart-total-price"),
  deliveryMethod: document.getElementById("delivery-method"),
  npAddressGroup: document.getElementById("np-address-group"),
  npAddress: document.getElementById("np-address"),
  customerContact: document.getElementById("customer-contact"),
  contactError: document.getElementById("contact-error"),
  orderSuccess: document.getElementById("order-success"),
  orderPreview: document.getElementById("order-preview"),
  copyAgainBtn: document.getElementById("copy-again-btn"),
  newProductsGrid: document.getElementById("new-products-grid"),
  catalogGrid: document.getElementById("catalog-grid"),
  emptyCatalog: document.getElementById("empty-catalog"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  searchInput: document.getElementById("search-input"),
  searchClear: document.getElementById("search-clear"),
  filterTabs: document.getElementById("filter-tabs"),
  toastContainer: document.getElementById("toast-container")
};

// =========================================================
// Допоміжні функції
// =========================================================
function formatPrice(amount) {
  return `${amount.toLocaleString("uk-UA")} грн`;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (err) {
    // Ігноруємо помилку, якщо localStorage заблокований
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Переходимо до запасного способу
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
// Рендеринг карток товарів
// =========================================================
function createProductMediaMarkup(product) {
  if (product.image && product.image.trim() !== "") {
    return `
      <img
        src="${product.image}"
        alt="${product.title}"
        class="product-img"
        loading="lazy"
        onerror="this.outerHTML='<div class=\\'product-placeholder\\'><span class=\\'placeholder-emoji\\'>${product.emoji}</span><span class=\\'placeholder-fandom\\'>GeekMarket</span></div>'"
      >
    `;
  }

  return `
    <div class="product-placeholder">
      <span class="placeholder-emoji" aria-hidden="true">${product.emoji}</span>
      <span class="placeholder-fandom">${product.categoryLabel}</span>
    </div>
  `;
}

function createProductCardHTML(product) {
  const newBadge = product.isNew ? `<span class="badge-new">New</span>` : "";

  return `
    <article class="product-card glass-card">
      <div class="product-media">
        ${createProductMediaMarkup(product)}
        <div class="product-badges">
          <span class="badge-category">${product.categoryLabel}</span>
          ${newBadge}
        </div>
      </div>

      <div class="product-body">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.description}</p>

        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button type="button" class="add-to-cart-btn" data-add-id="${product.id}">
            В кошик
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderNewProducts() {
  const newItems = products.filter((item) => item.isNew);
  elements.newProductsGrid.innerHTML = newItems.map(createProductCardHTML).join("");
}

function renderCatalog() {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      state.activeCategory === "all" || product.categories.includes(state.activeCategory);

    if (!matchesCategory) return false;
    if (!query) return true;

    const searchableText = `${product.title} ${product.fandom} ${product.description} ${product.categoryLabel}`.toLowerCase();
    return searchableText.includes(query);
  });

  if (filtered.length === 0) {
    elements.catalogGrid.innerHTML = "";
    elements.emptyCatalog.hidden = false;
  } else {
    elements.emptyCatalog.hidden = true;
    elements.catalogGrid.innerHTML = filtered.map(createProductCardHTML).join("");
  }
}

// =========================================================
// Логіка кошика
// =========================================================
function getCartTotals() {
  return state.cart.reduce(
    (acc, item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return acc;
      acc.count += item.qty;
      acc.total += product.price * item.qty;
      return acc;
    },
    { count: 0, total: 0 }
  );
}

function updateCartBadge(animate = false) {
  const { count } = getCartTotals();
  elements.cartCount.textContent = `(${count})`;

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

  elements.cartItems.innerHTML = state.cart
    .map((cartItem) => {
      const product = products.find((p) => p.id === cartItem.id);
      if (!product) return "";

      const thumb =
        product.image && product.image.trim() !== ""
          ? `<img src="${product.image}" alt="${product.title}">`
          : `<span aria-hidden="true">${product.emoji}</span>`;

      return `
        <div class="cart-item" data-id="${product.id}">
          <div class="cart-item-thumb">${thumb}</div>
          <div class="cart-item-info">
            <h4 class="cart-item-title">${product.title}</h4>
            <div class="cart-item-price">${formatPrice(product.price * cartItem.qty)}</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button type="button" class="qty-btn" data-action="decrease" data-id="${product.id}" aria-label="Зменшити кількість">?</button>
              <span class="qty-value">${cartItem.qty}</span>
              <button type="button" class="qty-btn" data-action="increase" data-id="${product.id}" aria-label="Збільшити кількість">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-action="remove" data-id="${product.id}">Видалити</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function addToCart(productId, buttonEl) {
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ id: productId, qty: 1 });
  }

  elements.orderSuccess.hidden = true;
  saveCart();
  renderCart();
  updateCartBadge(true);

  if (buttonEl) {
    const originalText = "В кошик";
    buttonEl.textContent = "Додано ?";
    buttonEl.classList.add("is-added");
    setTimeout(() => {
      buttonEl.textContent = originalText;
      buttonEl.classList.remove("is-added");
    }, 1000);
  }

  const product = products.find((p) => p.id === productId);
  if (product) {
    showToast(`«${product.title}» додано в кошик!`);
  }
}

function changeCartItemQty(productId, delta) {
  const index = state.cart.findIndex((item) => item.id === productId);
  if (index === -1) return;

  state.cart[index].qty += delta;
  if (state.cart[index].qty <= 0) {
    state.cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

// =========================================================
// Керування модальними вікнами та меню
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
  const isNP = elements.deliveryMethod.value.startsWith("Нова Пошта");
  elements.npAddressGroup.hidden = !isNP;
}

// =========================================================
// Обробники подій
// =========================================================
function bindEvents() {
  // Мобільне меню
  elements.burgerBtn.addEventListener("click", () => toggleMobileNav());

  elements.mainNav.addEventListener("click", (event) => {
    if (event.target.classList.contains("nav-link")) {
      toggleMobileNav(true);
    }
  });

  // Відкриття / закриття кошика
  elements.openCartBtn.addEventListener("click", openCartDrawer);
  elements.closeCartBtn.addEventListener("click", closeCartDrawer);
  elements.cartBackdrop.addEventListener("click", closeCartDrawer);

  elements.cartGoCatalog.addEventListener("click", () => {
    closeCartDrawer();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCartDrawer();
      toggleMobileNav(true);
    }
  });

  // Додавання товарів із Новинок або Каталогу (делегування)
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add-id]");
    if (!addBtn) return;
    const productId = Number(addBtn.dataset.addId);
    addToCart(productId, addBtn);
  });

  // Керування товарами всередині кошика
  elements.cartItems.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const productId = Number(actionBtn.dataset.id);
    const action = actionBtn.dataset.action;

    if (action === "increase") changeCartItemQty(productId, 1);
    if (action === "decrease") changeCartItemQty(productId, -1);
    if (action === "remove") removeCartItem(productId);
  });

  // Фільтри категорій
  elements.filterTabs.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;

    state.activeCategory = btn.dataset.category;
    elements.filterTabs.querySelectorAll(".filter-btn").forEach((tab) => {
      const isActive = tab === btn;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    renderCatalog();
  });

  // Живий пошук
  elements.searchInput.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    elements.searchClear.hidden = state.searchQuery.length === 0;
    renderCatalog();
  });

  elements.searchClear.addEventListener("click", () => {
    state.searchQuery = "";
    elements.searchInput.value = "";
    elements.searchClear.hidden = true;
    elements.searchInput.focus();
    renderCatalog();
  });

  elements.resetFiltersBtn.addEventListener("click", () => {
    state.activeCategory = "all";
    state.searchQuery = "";
    elements.searchInput.value = "";
    elements.searchClear.hidden = true;
    elements.filterTabs.querySelectorAll(".filter-btn").forEach((tab) => {
      const isAll = tab.dataset.category === "all";
      tab.classList.toggle("active", isAll);
      tab.setAttribute("aria-selected", String(isAll));
    });
    renderCatalog();
  });

  // Вибір способу доставки
  elements.deliveryMethod.addEventListener("change", toggleNovaPoshtaField);

  // Оформлення замовлення
  elements.checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const contact = elements.customerContact.value.trim();
    if (!contact) {
      elements.contactError.hidden = false;
      elements.customerContact.focus();
      return;
    }
    elements.contactError.hidden = true;

    const { total } = getCartTotals();
    const delivery = elements.deliveryMethod.value;
    const npAddress = elements.npAddress.value.trim();

    const lines = state.cart.map((item, idx) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return "";
      return `${idx + 1}. ${product.title} ? ${item.qty} — ${formatPrice(product.price * item.qty)}`;
    });

    const deliveryText =
      delivery.startsWith("Нова Пошта") && npAddress
        ? `${delivery} (${npAddress})`
        : delivery;

    const orderText = [
      "??? Замовлення з сайту GeekMarket",
      "",
      "Товари:",
      ...lines.filter(Boolean),
      "",
      `?? Разом: ${formatPrice(total)}`,
      `?? Отримання: ${deliveryText}`,
      `?? Контакт: ${contact}`
    ].join("\n");

    state.lastOrderText = orderText;
    await copyToClipboard(orderText);

    // Очищуємо кошик та показуємо блок підтвердження
    state.cart = [];
    saveCart();
    elements.orderPreview.textContent = orderText;
    elements.orderSuccess.hidden = false;
    renderCart();

    showToast("Замовлення скопійовано!");
  });

  // Повторне копіювання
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
  renderNewProducts();
  renderCatalog();
  renderCart();
  toggleNovaPoshtaField();
  bindEvents();
});