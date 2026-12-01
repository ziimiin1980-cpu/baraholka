/* Главная страница: категории и свежие объявления из базы */

(async () => {
  const categoryGrid = document.getElementById("category-grid");
  const latestGrid = document.getElementById("latest-ads");
  const categorySelect = document.querySelector(".hero-search select");

  try {
    const [categories, ads] = await Promise.all([
      API.getCategories(),
      API.getAds()
    ]);

    const activeAds = ads.filter((ad) => ad.status === "active");

    categoryGrid.innerHTML = categories.map((category) => {
      const count = activeAds.filter(
        (ad) => ad.category_id === category.id
      ).length;

      return `
        <a class="category-card cat-${category.id}" href="catalog.html?category=${category.id}">
          <span class="category-icon">${App.categoryIcon(category.id)}</span>
          <span class="category-body">
            <strong>${App.escapeHtml(category.title)}</strong>
            <span>${count} ${App.plural(count, "объявление", "объявления", "объявлений")}</span>
          </span>
          <svg class="icon category-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>`;
    }).join("");

    latestGrid.innerHTML = activeAds.slice(0, 8).map(App.adCard).join("");
    App.fillCategorySelect(categorySelect, categories, "Все категории");

    const adsStat = document.querySelector("[data-stat-ads]");
    if (adsStat) adsStat.textContent = activeAds.length;

    const categoriesStat = document.querySelector("[data-stat-categories]");
    if (categoriesStat) categoriesStat.textContent = categories.length;
  } catch (error) {
    console.error(error);
    categoryGrid.innerHTML = App.emptyState(
      "Не удалось загрузить категории",
      "Проверьте, что сервер и PostgreSQL запущены.",
      ""
    );
    latestGrid.innerHTML = App.emptyState(
      "Не удалось загрузить объявления",
      "Запустите сервер командой npm start и обновите страницу.",
      ""
    );
    App.toast("Нет связи с сервером или базой данных", "error");
  }
})();
