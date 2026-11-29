/* ============================================================
   Демонстрационные данные сайта «Толкучка»
   Структура повторяет будущую базу данных:
   users, categories, ads
   ============================================================ */

const DEMO_USERS = [
  {
    id: 1,
    name: "Анна Морозова",
    email: "anna@example.com",
    password: "demo1234",
    contact: "+7 (912) 345-67-89",
    city: "Москва"
  },
  {
    id: 2,
    name: "Дмитрий Соколов",
    email: "dmitry@example.com",
    password: "demo1234",
    contact: "+7 (903) 118-42-76",
    city: "Санкт-Петербург"
  },
  {
    id: 3,
    name: "Марина Ким",
    email: "marina@example.com",
    password: "demo1234",
    contact: "+7 (926) 540-18-33",
    city: "Казань"
  }
];

const CATEGORIES = [
  { id: 1, title: "Электроника" },
  { id: 2, title: "Транспорт" },
  { id: 3, title: "Для дома" },
  { id: 4, title: "Одежда" },
  { id: 5, title: "Детям" },
  { id: 6, title: "Хобби" },
  { id: 7, title: "Спорт" },
  { id: 8, title: "Книги" }
];

const DEMO_ADS = [
  {
    id: 1,
    user_id: 1,
    category_id: 2,
    title: "Городской велосипед, рама 54 см",
    price: 34000,
    status: "active",
    description:
      "Лёгкий городской велосипед на стальной раме. Полностью обслужен перед продажей: новые покрышки, тормозные колодки и цепь. Подходит для города и неспешных загородных поездок. Есть небольшие потёртости на раме — на фото всё видно. Продаю, потому что переехал и купил складной.",
    image: "assets/img/bicycle.jpg",
    city: "Москва",
    created_at: "2026-11-29T09:20:00"
  },
  {
    id: 2,
    user_id: 2,
    category_id: 3,
    title: "Кресло с велюровой обивкой",
    price: 8500,
    status: "active",
    description:
      "Уютное кресло в скандинавском стиле, обивка из плотного велюра светло-бежевого цвета. Каркас деревянный, ножки устойчивые. Стояло в гостиной, состояние отличное, без пятен и затяжек. Самовывоз из Приморского района, помогу спустить к машине.",
    image: "assets/img/armchair.jpg",
    city: "Санкт-Петербург",
    created_at: "2026-11-28T18:40:00"
  },
  {
    id: 3,
    user_id: 3,
    category_id: 6,
    title: "Фотоаппарат Polaroid OneStep 2",
    price: 7900,
    status: "active",
    description:
      "Камера мгновенной печати в отличном состоянии. Работает исправно, вспышка и объектив без повреждений. В комплекте ремешок и коробка. Плёнка в подарок не входит, но в городе её легко купить. Продаю, так как редко снимаю на полароид.",
    image: "assets/img/camera.jpg",
    city: "Казань",
    created_at: "2026-11-28T14:10:00"
  },
  {
    id: 4,
    user_id: 1,
    category_id: 6,
    title: "Акустическая гитара с чехлом",
    price: 11500,
    status: "active",
    description:
      "Гитара с мягким и ровным звучанием, подойдёт для занятий и игры у костра. Гриф ровный, колки держат строй, струны недавно заменены. В комплекте плотный чехол и набор медиаторов. Можно приехать и послушать в центре Москвы.",
    image: "assets/img/guitar.jpg",
    city: "Москва",
    created_at: "2026-11-27T20:05:00"
  },
  {
    id: 5,
    user_id: 3,
    category_id: 4,
    title: "Кроссовки Nike Air Max, 42 размер",
    price: 6900,
    status: "active",
    description:
      "Белые кроссовки Nike Air Max 270. Надевал несколько раз, практически как новые: подошва чистая, сетка без зацепок. Размер 42 EU, стелька 27 см. Продаю, потому что взял на полразмера меньше. Отправлю фото на ноге по запросу.",
    image: "assets/img/sneakers.jpg",
    city: "Казань",
    created_at: "2026-11-27T12:30:00"
  },
  {
    id: 6,
    user_id: 2,
    category_id: 3,
    title: "Кофемашина для дома",
    price: 14000,
    status: "sold",
    description:
      "Компактная рожковая кофемашина с капучинатором. Работает исправно, регулярно чистилась. Вместе с машиной отдам темпер и две чашки. Объявление уже неактуально — кофемашина продана.",
    image: "assets/img/coffee.jpg",
    city: "Санкт-Петербург",
    created_at: "2026-11-26T17:15:00"
  },
  {
    id: 7,
    user_id: 1,
    category_id: 1,
    title: "Монитор Apple iMac 27″",
    price: 52000,
    status: "active",
    description:
      "Моноблок iMac 27 дюймов в идеальном состоянии. Экран без царапин и засветов, компьютер не зависает и не шумит. Использовался только дома для учёбы и дизайна. В комплекте оригинальная клавиатура, мышь и кабель питания. Возможен обмен на ноутбук.",
    image: "assets/img/monitor.jpg",
    city: "Москва",
    created_at: "2026-11-26T11:00:00"
  },
  {
    id: 8,
    user_id: 2,
    category_id: 5,
    title: "Ретро-коляска для новорождённых",
    price: 12000,
    status: "active",
    description:
      "Коляска-люлька в винтажном стиле: корпус на металлическом каркасе, внутри мягкий светлый салон. Использовалась аккуратно, всё механизмы работают. Подойдёт для коллекции или фотосессий, а также для прогулок с малышом. Забирать самовывозом.",
    image: "assets/img/stroller.jpg",
    city: "Санкт-Петербург",
    created_at: "2026-11-25T16:45:00"
  },
  {
    id: 9,
    user_id: 3,
    category_id: 3,
    title: "Настольная лампа в стиле лофт",
    price: 2800,
    status: "active",
    description:
      "Металлическая лампа матового графитового цвета. Регулируется по высоте и наклону, плавно поворачивается. Отлично подходит для рабочего стола или прикроватной тумбы. Кабель и вилка в порядке, лампа проверена.",
    image: "assets/img/lamp.jpg",
    city: "Казань",
    created_at: "2026-11-25T10:20:00"
  },
  {
    id: 10,
    user_id: 1,
    category_id: 4,
    title: "Джинсовая куртка, размер M",
    price: 4500,
    status: "sold",
    description:
      "Плотная джинсовая куртка унисекс, размер M. Носилась один сезон, состояние хорошее. Есть пара карманов, все пуговицы на месте. Уже продана, оставил объявление для истории.",
    image: "assets/img/jacket.jpg",
    city: "Москва",
    created_at: "2026-11-24T19:35:00"
  },
  {
    id: 11,
    user_id: 2,
    category_id: 1,
    title: "Смартфон iPhone 13, 128 ГБ",
    price: 42000,
    status: "active",
    description:
      "iPhone 13 в тёмно-сером цвете, 128 ГБ. Аккумулятор в хорошем состоянии, экран без сколов, телефон всегда был в чехле и с защитным стеклом. Face ID и камеры работают идеально. В комплекте кабель и чехол. Проверка при встрече.",
    image: "assets/img/phone.jpg",
    city: "Санкт-Петербург",
    created_at: "2026-11-24T13:10:00"
  },
  {
    id: 12,
    user_id: 3,
    category_id: 8,
    title: "Книги по бизнесу, 8 штук",
    price: 2400,
    status: "active",
    description:
      "Подборка книг о предпринимательстве и саморазвитии: Zero to One, Ego is the Enemy и другие. Все книги в хорошем состоянии, читались аккуратно. Продаю комплектом, по одной не разбираю. Могу встретиться в центре Казани.",
    image: "assets/img/books.jpg",
    city: "Казань",
    created_at: "2026-11-23T15:50:00"
  },
  {
    id: 13,
    user_id: 1,
    category_id: 6,
    title: "Виниловые пластинки, 15 штук",
    price: 4500,
    status: "active",
    description:
      "Коллекция виниловых пластинок разных жанров: джаз, рок и электроника. Все диски проверены, слушаются без заеданий. Конверты с лёгкими следами времени. Продаю целиком, готова показать и включить любую пластинку при встрече.",
    image: "assets/img/vinyl.jpg",
    city: "Москва",
    created_at: "2026-11-22T18:00:00"
  },
  {
    id: 14,
    user_id: 2,
    category_id: 7,
    title: "Гантели 2 × 15 кг",
    price: 3500,
    status: "active",
    description:
      "Пара разборных гантелей с металлическими блинами. Хорошо ложатся в руку, покрытие без сколов. Подойдут для домашних тренировок. Вес одной гантели 15 кг. Самовывоз, забирать желательно на машине.",
    image: "assets/img/dumbbells.jpg",
    city: "Санкт-Петербург",
    created_at: "2026-11-21T09:40:00"
  }
];

/* ------------------------------------------------------------
   Хранилище.
   Пока данных нет на сервере, новые объявления и пользователи
   сохраняются в localStorage браузера. Позже эти функции можно
   заменить запросами к API и базе данных.
   ------------------------------------------------------------ */
const Store = {
  read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  },

  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn("Не удалось сохранить данные в localStorage", error);
      return false;
    }
  },

  getUsers() {
    return DEMO_USERS.concat(this.read("tolkuchka_users", []));
  },

  findUser(id) {
    return this.getUsers().find((user) => user.id === id) || null;
  },

  saveUser(user) {
    const users = this.read("tolkuchka_users", []);
    users.push(user);
    return this.write("tolkuchka_users", users);
  },

  nextUserId() {
    return this.getUsers().reduce((max, user) => Math.max(max, user.id), 0) + 1;
  },

  getAds() {
    const custom = this.read("tolkuchka_ads", []);
    return custom.concat(DEMO_ADS);
  },

  findAd(id) {
    return this.getAds().find((ad) => String(ad.id) === String(id)) || null;
  },

  saveAd(ad) {
    const ads = this.read("tolkuchka_ads", []);
    ads.push(ad);
    return this.write("tolkuchka_ads", ads);
  },

  nextAdId() {
    return this.getAds().reduce((max, ad) => Math.max(max, ad.id), 0) + 1;
  },

  getSession() {
    return this.read("tolkuchka_session", null);
  },

  setSession(user) {
    this.write("tolkuchka_session", {
      id: user.id,
      name: user.name,
      email: user.email,
      contact: user.contact || "",
      city: user.city || ""
    });
  },

  clearSession() {
    localStorage.removeItem("tolkuchka_session");
  }
};
