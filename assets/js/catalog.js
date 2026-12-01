/* Каталог: поиск, фильтры, сортировка и синхронизация с URL */

(async () => {
  let ads = [];
  let categories = [];

  const elements = {
    search: document.getElementById("catalog-search"),
    clearSearch: document.getElementById("search-clear"),
    sort: document.getElementById("sort"),
    categoryFilter: document.getElementById("category-filter"),
    priceMin: document.getElementById("price-min"),
    priceMax: document.getElementById("price-max"),
    reset: document.getElementById("reset-filters"),
    filters: document.getElementById("filters"),
    filtersToggle: document.getElementById("filters-toggle"),
    filtersClose: document.getElementById("filters-close"),
    filterCount: document.getElementById("filter-count"),
    activeFilters: document.getElementById("active-filters"),
    resultsCount: document.getElementById("results-count"),
    grid: document.getElementById("catalog-ads"),
    empty: document.getElementById("catalog-empty")
  };

  const validSorts = ["new", "price-asc", "price-desc"];
  const urlCategory = Number(App.getParam("category"));
  const urlSort = App.getParam("sort");
  const urlMin = App.getParam("min");
  const urlMax = App.getParam("max");

  const state = {
    q: (App.getParam("q") || "").trim(),
    category: Number(urlCategory) || 0,
    min: urlMin !== null && urlMin !== "" ? Number(urlMin) : null,
    max: urlMax !== null && urlMax !== "" ? Number(urlMax) : null,
    sort: validSorts.includes(urlSort) ? urlSort : "new"
  };

  function renderCategories() {
    const rows = [{ id: 0, title: "Все категории", count: ads.length }].concat(
      categories.map((category) => ({
        id: category.id,
        title: category.title,
        count: ads.filter((ad) => ad.category_id === category.id).length
      }))
    );

    elements.categoryFilter.innerHTML = rows
      .map((category) => {
        const active = state.category === category.id;
        return `
          <button class="filter-option${active ? " is-active" : ""}" type="button"
                  data-category="${category.id}" aria-pressed="${active}">
            <span class="filter-radio" aria-hidden="true"></span>
            <span class="filter-label">${App.escapeHtml(category.title)}</span>
            <span class="filter-count">${category.count}</span>
          </button>`;
      })
      .join("");
  }

  function filteredAds() {
    const query = state.q.toLocaleLowerCase("ru");

    return ads.filter((ad) => {
      if (query && !ad.title.toLocaleLowerCase("ru").includes(query)) return false;
      if (state.category && ad.category_id !== state.category) return false;
      if (state.min !== null && !Number.isNaN(state.min) && ad.price < state.min) return false;
      if (state.max !== null && !Number.isNaN(state.max) && ad.price > state.max) return false;
      return true;
    });
  }

  function sortedAds(list) {
    return list.slice().sort((a, b) => {
      if (state.sort === "price-asc") return a.price - b.price;
      if (state.sort === "price-desc") return b.price - a.price;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }

  function renderActiveFilters() {
    const chips = [];

    if (state.q) {
      chips.push(
        `<button class="filter-chip" type="button" data-clear="q">Поиск: «${App.escapeHtml(state.q)}» ${App.icon("x")}</button>`
      );
    }

    if (state.category) {
      const selectedCategory = categories.find(
        (item) => item.id === state.category
      );
      chips.push(
        `<button class="filter-chip" type="button" data-clear="category">${App.escapeHtml(selectedCategory ? selectedCategory.title : "Категория")} ${App.icon("x")}</button>`
      );
    }

    if (state.min !== null || state.max !== null) {
      const minText = state.min !== null && !Number.isNaN(state.min) ? App.formatPrice(state.min) : "0 ₽";
      const maxText = state.max !== null && !Number.isNaN(state.max) ? App.formatPrice(state.max) : "без ограничений";
      chips.push(
        `<button class="filter-chip" type="button" data-clear="price">Цена: ${minText} — ${maxText} ${App.icon("x")}</button>`
      );
    }

    elements.activeFilters.innerHTML = chips.join("");

    const activeCount =
      (state.q ? 1 : 0) +
      (state.category ? 1 : 0) +
      (state.min !== null || state.max !== null ? 1 : 0);

    elements.filterCount.textContent = activeCount;
    elements.filterCount.hidden = activeCount === 0;
  }

  function syncUrl() {
    const params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.category) params.set("category", state.category);
    if (state.min !== null && !Number.isNaN(state.min)) params.set("min", state.min);
    if (state.max !== null && !Number.isNaN(state.max)) params.set("max", state.max);
    if (state.sort !== "new") params.set("sort", state.sort);

    const query = params.toString();
    const url = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState(null, "", url);
  }

  function renderResults() {
    const results = sortedAds(filteredAds());

    elements.resultsCount.innerHTML = `Найдено <strong>${results.length}</strong> ${App.plural(
      results.length,
      "объявление",
      "объявления",
      "объявлений"
    )}`;

    if (results.length) {
      elements.grid.innerHTML = results.map(App.adCard).join("");
      elements.grid.hidden = false;
      elements.empty.hidden = true;
    } else {
      elements.grid.innerHTML = "";
      elements.grid.hidden = true;
      elements.empty.hidden = false;
      elements.empty.innerHTML = App.emptyState(
        "Ничего не нашлось",
        "Попробуйте изменить запрос, выбрать другую категорию или расширить диапазон цены.",
        '<button class="btn btn-primary" type="button" data-reset>Сбросить фильтры</button>'
      );
    }

    renderActiveFilters();
    elements.clearSearch.hidden = state.q.length === 0;
    syncUrl();
  }

  function closeFilters() {
    elements.filters.classList.remove("is-open");
    elements.filtersToggle.setAttribute("aria-expanded", "false");
  }

  function resetFilters() {
    state.q = "";
    state.category = 0;
    state.min = null;
    state.max = null;
    state.sort = "new";

    elements.search.value = "";
    elements.priceMin.value = "";
    elements.priceMax.value = "";
    elements.sort.value = "new";

    renderCategories();
    renderResults();
    closeFilters();
  }

  /* Начальное состояние из URL */
  elements.search.value = state.q;
  elements.sort.value = state.sort;
  if (state.min !== null && !Number.isNaN(state.min)) elements.priceMin.value = state.min;
  if (state.max !== null && !Number.isNaN(state.max)) elements.priceMax.value = state.max;

  try {
    const data = await Promise.all([API.getAds(), API.getCategories()]);
    ads = data[0].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
    categories = data[1];

    if (state.category && !categories.some((item) => item.id === state.category)) {
      state.category = 0;
    }
  } catch (error) {
    console.error(error);
    elements.resultsCount.textContent = "Не удалось загрузить объявления";
    elements.grid.hidden = true;
    elements.empty.hidden = false;
    elements.empty.innerHTML = App.emptyState(
      "Каталог не загрузился",
      "Проверьте, что сервер и PostgreSQL запущены, затем обновите страницу.",
      ""
    );
    App.toast("Нет связи с сервером или базой данных", "error");
    return;
  }

  renderCategories();
  renderResults();

  /* События */
  elements.search.addEventListener("input", () => {
    state.q = elements.search.value.trim();
    renderResults();
  });

  elements.clearSearch.addEventListener("click", () => {
    state.q = "";
    elements.search.value = "";
    elements.search.focus();
    renderResults();
  });

  elements.sort.addEventListener("change", () => {
    state.sort = validSorts.includes(elements.sort.value) ? elements.sort.value : "new";
    renderResults();
  });

  elements.categoryFilter.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = Number(button.dataset.category);
    renderCategories();
    renderResults();
    if (window.innerWidth <= 1024) closeFilters();
  });

  function onPriceInput() {
    const minValue = elements.priceMin.value;
    const maxValue = elements.priceMax.value;
    state.min = minValue === "" ? null : Math.max(0, Number(minValue));
    state.max = maxValue === "" ? null : Math.max(0, Number(maxValue));
    renderResults();
  }

  elements.priceMin.addEventListener("input", onPriceInput);
  elements.priceMax.addEventListener("input", onPriceInput);

  elements.reset.addEventListener("click", resetFilters);

  elements.empty.addEventListener("click", (event) => {
    if (event.target.closest("[data-reset]")) resetFilters();
  });

  elements.activeFilters.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-clear]");
    if (!chip) return;

    const target = chip.dataset.clear;
    if (target === "q") {
      state.q = "";
      elements.search.value = "";
    }
    if (target === "category") {
      state.category = 0;
      renderCategories();
    }
    if (target === "price") {
      state.min = null;
      state.max = null;
      elements.priceMin.value = "";
      elements.priceMax.value = "";
    }
    renderResults();
  });

  elements.filtersToggle.addEventListener("click", () => {
    const isOpen = elements.filters.classList.toggle("is-open");
    elements.filtersToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      elements.filtersClose.focus();
    }
  });

  elements.filtersClose.addEventListener("click", () => {
    closeFilters();
    elements.filtersToggle.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && elements.filters.classList.contains("is-open")) {
      closeFilters();
      elements.filtersToggle.focus();
    }
  });
})();
