/* Страница объявления: данные из базы, продавец, похожие товары */

(async () => {
  const root = document.getElementById("ad-root");
  const similarBlock = document.getElementById("similar-block");
  const similarGrid = document.getElementById("similar-ads");
  const id = App.getParam("id");

  function showMessage(title, text) {
    root.innerHTML = `
      <nav class="breadcrumbs" aria-label="Хлебные крошки">
        <a href="index.html">Главная</a>
        <span aria-hidden="true">/</span>
        <a href="catalog.html">Каталог</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Объявление</span>
      </nav>
      ${App.emptyState(
        title,
        text,
        '<div class="empty-actions"><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a><a class="btn btn-ghost" href="index.html">На главную</a></div>'
      )}`;
  }

  if (!id) {
    document.title = "Объявление не найдено — Толкучка";
    showMessage(
      "Объявление не найдено",
      "Ссылка не содержит номера объявления. Вернитесь в каталог и выберите товар."
    );
    return;
  }

  let ad;

  try {
    ad = await API.getAd(id);
  } catch (error) {
    console.error(error);
    document.title = "Объявление не найдено — Толкучка";
    showMessage(
      error.status === 404 ? "Объявление не найдено" : "Не удалось загрузить объявление",
      error.status === 404
        ? "Возможно, его уже продали или ссылка устарела. Посмотрите другие вещи в каталоге."
        : "Проверьте, что сервер и PostgreSQL запущены, затем обновите страницу."
    );
    return;
  }

  let allAds = [];
  try {
    allAds = await API.getAds();
  } catch (error) {
    console.error(error);
    allAds = [ad];
  }

  const sellerName = ad.seller_name || "Продавец";
  const sellerPhone = ad.contact || "";
  const sellerCity = ad.city || "Россия";
  const sellerAds = allAds.filter(
    (item) => item.user_id === ad.user_id && item.status === "active"
  ).length;
  const category = ad.category_title || "Без категории";
  const sold = ad.status === "sold";
  const shortTitle =
    ad.title.length > 34 ? ad.title.slice(0, 34).trim() + "…" : ad.title;

  document.title = `${ad.title} — Толкучка`;

  const description = App.escapeHtml(ad.description || "Описание не указано.")
    .replace(/\n/g, "<br>");
  const telHref = sellerPhone.replace(/[^\d+]/g, "");

  root.innerHTML = `
    <nav class="breadcrumbs ad-breadcrumbs" aria-label="Хлебные крошки">
      <a href="index.html">Главная</a>
      <span aria-hidden="true">/</span>
      <a href="catalog.html">Каталог</a>
      <span aria-hidden="true">/</span>
      <a href="catalog.html?category=${ad.category_id}">${App.escapeHtml(category)}</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${App.escapeHtml(shortTitle)}</span>
    </nav>

    <div class="ad-detail${sold ? " is-sold" : ""}">
      <div class="ad-gallery">
        <div class="ad-photo">
          <img src="${App.escapeHtml(ad.image || "assets/img/placeholder.svg")}"
               alt="${App.escapeHtml(ad.title)}"
               onerror="this.onerror=null;this.src='assets/img/placeholder.svg'">
          ${sold ? '<span class="ad-sold-overlay">Продано</span>' : ""}
        </div>
        <div class="ad-photo-meta">
          <span>${App.icon("image")} 1 фотография</span>
          <span>${App.icon("user")} Частное объявление</span>
        </div>

        <div class="buyer-note">
          <div class="buyer-note-head">
            ${App.icon("shield")}
            <strong>Что проверить при встрече</strong>
          </div>
          <ul>
            <li>${App.icon("check")} Комплектацию и работу устройства</li>
            <li>${App.icon("check")} Документы и серийный номер</li>
            <li>${App.icon("check")} Оплату только после осмотра</li>
          </ul>
        </div>
      </div>

      <div class="ad-info">
        <div class="ad-info-card">
          <div class="ad-tags">
            <a class="badge badge-category-link" href="catalog.html?category=${ad.category_id}">
              ${App.escapeHtml(category)}
            </a>
            <span class="status-badge${sold ? " is-sold" : ""}">
              <span aria-hidden="true"></span>${sold ? "Продано" : "Продаётся"}
            </span>
          </div>

          <h1 class="ad-title">${App.escapeHtml(ad.title)}</h1>
          <p class="ad-price">${App.formatPrice(ad.price)}</p>

          <div class="ad-meta-list">
            <span>${App.icon("pin")}${App.escapeHtml(ad.city || "Город не указан")}</span>
            <span>${App.icon("calendar")}${App.formatDate(ad.created_at, "full")}</span>
          </div>

          <div class="ad-divider"></div>

          <div class="ad-description">
            <h2>Описание</h2>
            <p>${description}</p>
          </div>
        </div>

        ${sold ? `<div class="notice">${App.icon("info")}<p>Это объявление уже неактуально: товар продан. Посмотрите похожие предложения ниже.</p></div>` : ""}

        <div class="seller-card">
          <div class="seller-head">
            <span class="avatar avatar-lg">${App.escapeHtml(App.initials(sellerName))}</span>
            <div class="seller-identity">
              <span class="seller-label">Продавец</span>
              <h2>${App.escapeHtml(sellerName)}</h2>
              <p>${App.escapeHtml(sellerCity)} · ${sellerAds} ${App.plural(
                sellerAds,
                "активное объявление",
                "активных объявления",
                "активных объявлений"
              )}</p>
            </div>
          </div>

          <div class="seller-actions">
            <div id="phone-slot">
              ${
                sellerPhone
                  ? `<button class="btn btn-primary btn-block" type="button" id="show-phone">
                       ${App.icon("phone")}<span>Показать телефон</span>
                     </button>`
                  : `<button class="btn btn-primary btn-block" type="button" disabled>Телефон не указан</button>`
              }
            </div>
            <button class="btn btn-ghost btn-block" type="button" id="message-seller">
              ${App.icon("mail")}Написать сообщение
            </button>
          </div>

          <p class="seller-hint">
            ${App.icon("shield")}
            Не переводите предоплату до личной встречи
          </p>
        </div>
      </div>
    </div>`;

  const showPhone = document.getElementById("show-phone");
  if (showPhone && sellerPhone) {
    showPhone.addEventListener("click", () => {
      const slot = document.getElementById("phone-slot");
      slot.innerHTML = `
        <a class="btn btn-primary btn-block" href="tel:${telHref}">
          ${App.icon("phone")}
          <span>${App.escapeHtml(App.formatPhone(sellerPhone))}</span>
        </a>`;
    });
  }

  const messageButton = document.getElementById("message-seller");
  if (messageButton) {
    messageButton.addEventListener("click", () => {
      if (!API.getSession()) {
        App.toast("Войдите в аккаунт, чтобы написать продавцу", "error");
        return;
      }
      App.toast("Чат пока не реализован");
    });
  }

  const otherAds = allAds
    .filter((item) => String(item.id) !== String(ad.id) && item.status === "active")
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const sameCategory = otherAds.filter(
    (item) => item.category_id === ad.category_id
  );
  const rest = otherAds.filter((item) => item.category_id !== ad.category_id);
  const similar = sameCategory.concat(rest).slice(0, 4);

  if (similar.length) {
    similarGrid.innerHTML = similar.map(App.adCard).join("");
    similarBlock.hidden = false;
  }
})();
