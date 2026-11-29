/* Главная страница: категории и свежие объявления */

(() => {
  const ads = Store.getAds().sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
  const activeAds = ads.filter((ad) => ad.status === "active");

  const categoryGrid = document.getElementById("category-grid");
  if (categoryGrid) {
    categoryGrid.innerHTML = CATEGORIES.map((category) => {
      const count = activeAds.filter((ad) => ad.category_id === category.id).length;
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
  }

  const latestGrid = document.getElementById("latest-ads");
  if (latestGrid) {
    latestGrid.innerHTML = activeAds.slice(0, 8).map(App.adCard).join("");
  }

  const adsStat = document.querySelector("[data-stat-ads]");
  if (adsStat) adsStat.textContent = activeAds.length;

  const categoriesStat = document.querySelector("[data-stat-categories]");
  if (categoriesStat) categoriesStat.textContent = CATEGORIES.length;
})();
