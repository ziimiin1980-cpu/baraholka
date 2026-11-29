/* ============================================================
   Общие функции: форматирование, карточки, шапка, меню, тосты
   ============================================================ */

const App = (() => {
  const MONTHS_SHORT = [
    "янв.", "февр.", "мар.", "апр.", "мая", "июн.",
    "июл.", "авг.", "сент.", "окт.", "нояб.", "дек."
  ];
  const MONTHS_FULL = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
  ];

  const paths = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    phone: '<path d="M5 4h4l2 5-3 2a13 13 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m3 3 18 18M10.6 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.2 6.2A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4-.8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>'
  };

  const categoryIcons = {
    1: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    2: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M5.5 17.5 9 9h5l4.5 8.5M9 9h4.5M14 9l1.5-3H18"/>',
    3: '<path d="M4 12V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2 12h20v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5Z"/><path d="M6 19v2M18 19v2"/>',
    4: '<path d="M8 3 3.5 5.5 5 9l2-1v11h10V8l2 1 1.5-3.5L16 3a4 4 0 0 1-8 0Z"/>',
    5: '<path d="M4 18h4l2.5-9H18"/><circle cx="10" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M18 9h2M8 6a4 4 0 0 1 8 0"/>',
    6: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    7: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
    8: '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19a2 2 0 0 0 2 2h13v-4"/>'
  };

  function icon(name, className = "") {
    const path = paths[name] || paths.info;
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function categoryIcon(id, className = "") {
    const path = categoryIcons[id] || categoryIcons[1];
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (symbol) => {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[symbol];
    });
  }

  function categoryTitle(id) {
    const category = CATEGORIES.find((item) => item.id === Number(id));
    return category ? category.title : "Без категории";
  }

  function formatPrice(price) {
    return Number(price).toLocaleString("ru-RU") + "\u00A0₽";
  }

  function formatDate(value, style = "short") {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    if (style === "full") {
      return `${date.getDate()} ${MONTHS_FULL[date.getMonth()]} ${date.getFullYear()}`;
    }
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
  }

  function plural(number, one, few, many) {
    const mod10 = number % 10;
    const mod100 = number % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function initials(name) {
    return String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }

  function formatPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
      return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
    }
    if (digits.length === 10) {
      return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
    }
    return String(value || "");
  }

  function adCard(ad) {
    const image = escapeHtml(ad.image || "assets/img/placeholder.svg");
    const sold = ad.status === "sold";
    return `
      <article class="ad-card${sold ? " is-sold" : ""}">
        <a class="ad-card-media" href="ad.html?id=${encodeURIComponent(ad.id)}" tabindex="-1" aria-hidden="true">
          <img src="${image}" alt="${escapeHtml(ad.title)}" loading="lazy"
               onerror="this.onerror=null;this.src='assets/img/placeholder.svg'">
          <span class="badge badge-category">${escapeHtml(categoryTitle(ad.category_id))}</span>
          ${sold ? '<span class="badge badge-sold">Продано</span>' : ""}
        </a>
        <div class="ad-card-body">
          <h3 class="ad-card-title">
            <a href="ad.html?id=${encodeURIComponent(ad.id)}">${escapeHtml(ad.title)}</a>
          </h3>
          <p class="ad-card-price">${formatPrice(ad.price)}</p>
          <div class="ad-card-meta">
            <span>${escapeHtml(ad.city || "Город не указан")}</span>
            <span class="meta-dot" aria-hidden="true"></span>
            <span>${formatDate(ad.created_at)}</span>
          </div>
        </div>
      </article>`;
  }

  function emptyState(title, text, buttonHtml = "") {
    return `
      <div class="empty-state">
        <span class="empty-state-icon">${icon("search")}</span>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(text)}</p>
        ${buttonHtml}
      </div>`;
  }

  function toast(message, type = "success") {
    let stack = document.getElementById("toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toast-stack";
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.append(stack);
    }

    const element = document.createElement("div");
    element.className = `toast toast-${type}`;
    element.innerHTML = `${icon(type === "error" ? "info" : "check")}<span></span>`;
    element.querySelector("span").textContent = message;
    stack.append(element);

    window.setTimeout(() => {
      element.classList.add("is-leaving");
      window.setTimeout(() => element.remove(), 250);
    }, 3200);
  }

  function populateCategorySelects() {
    document.querySelectorAll("[data-category-select]").forEach((select) => {
      if (select.options.length > 1) return;
      const defaultLabel = select.dataset.default || "Все категории";
      select.innerHTML =
        `<option value="">${escapeHtml(defaultLabel)}</option>` +
        CATEGORIES.map(
          (category) =>
            `<option value="${category.id}">${escapeHtml(category.title)}</option>`
        ).join("");
    });
  }

  function initHeader() {
    const page = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const target = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
      const isCurrent =
        target === page ||
        (page === "" && target === "index.html") ||
        (page === "ad.html" && target === "catalog.html");
      if (isCurrent) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });

    const slot = document.querySelector("[data-auth-slot]");
    const session = Store.getSession();

    if (slot) {
      if (session) {
        const firstName = session.name.split(/\s+/)[0];
        slot.innerHTML = `
          <div class="user-menu">
            <button class="user-chip" type="button" aria-expanded="false" aria-haspopup="true">
              <span class="sr-only">Меню аккаунта</span>
              <span class="avatar avatar-sm">${escapeHtml(initials(session.name))}</span>
              <span class="user-chip-name">${escapeHtml(firstName)}</span>
              ${icon("chevron", "user-chip-chevron")}
            </button>
            <div class="user-dropdown" hidden>
              <div class="user-dropdown-head">
                <span class="avatar">${escapeHtml(initials(session.name))}</span>
                <div>
                  <strong>${escapeHtml(session.name)}</strong>
                  <span>${escapeHtml(session.email || "Гость")}</span>
                </div>
              </div>
              <a href="create.html" class="user-dropdown-link">${icon("plus")} Разместить объявление</a>
              <button type="button" class="user-dropdown-link user-dropdown-logout" data-logout>
                ${icon("arrow")} Выйти из аккаунта
              </button>
            </div>
          </div>`;
      } else {
        slot.innerHTML = `
          <a class="login-link" href="auth.html" aria-label="Войти в аккаунт">
            ${icon("user")}<span>Войти</span>
          </a>`;
      }
    }

    const userMenu = document.querySelector(".user-menu");
    if (userMenu) {
      const button = userMenu.querySelector(".user-chip");
      const dropdown = userMenu.querySelector(".user-dropdown");

      const closeDropdown = () => {
        dropdown.hidden = true;
        button.setAttribute("aria-expanded", "false");
      };

      button.addEventListener("click", () => {
        const isOpen = button.getAttribute("aria-expanded") === "true";
        if (isOpen) {
          closeDropdown();
        } else {
          dropdown.hidden = false;
          button.setAttribute("aria-expanded", "true");
        }
      });

      document.addEventListener("click", (event) => {
        if (!userMenu.contains(event.target)) closeDropdown();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeDropdown();
      });

      userMenu.querySelector("[data-logout]").addEventListener("click", () => {
        Store.clearSession();
        closeDropdown();
        toast("Вы вышли из аккаунта");
        window.setTimeout(() => window.location.reload(), 450);
      });
    }

    const header = document.querySelector(".site-header");
    const burger = document.querySelector(".burger");
    if (header && burger) {
      const setMenu = (open) => {
        header.classList.toggle("menu-open", open);
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      };

      burger.addEventListener("click", () => {
        setMenu(!header.classList.contains("menu-open"));
      });

      header.querySelectorAll(".main-nav a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
      });

      document.addEventListener("click", (event) => {
        if (!header.contains(event.target)) setMenu(false);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenu(false);
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 860) setMenu(false);
      });
    }
  }

  function initFooterYear() {
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = new Date().getFullYear();
    });
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  return {
    icon,
    categoryIcon,
    escapeHtml,
    categoryTitle,
    formatPrice,
    formatDate,
    plural,
    initials,
    formatPhone,
    adCard,
    emptyState,
    toast,
    getParam,
    init() {
      populateCategorySelects();
      initHeader();
      initFooterYear();
    }
  };
})();

App.init();
