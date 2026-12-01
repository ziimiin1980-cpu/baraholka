require("dotenv").config();

const path = require("path");
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const pool = new Pool({
  host: process.env.PGHOST || "127.0.0.1",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "baraholka",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || ""
});

app.use(express.json({ limit: "6mb" }));

const AD_SELECT = `
  SELECT
    a.id, a.user_id, a.category_id, a.title, a.price, a.status,
    a.description, a.image, a.city, a.created_at,
    u.name AS seller_name,
    u.contact,
    c.title AS category_title
  FROM ads a
  JOIN users u ON u.id = a.user_id
  JOIN categories c ON c.id = a.category_id
`;

function mapAd(row) {
  return {
    ...row,
    price: Number(row.price)
  };
}

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

/* ---------- API ---------- */

app.get("/api/health", asyncRoute(async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true });
}));

app.get("/api/categories", asyncRoute(async (req, res) => {
  const result = await pool.query(
    "SELECT id, title FROM categories ORDER BY id"
  );
  res.json(result.rows);
}));

app.get("/api/ads", asyncRoute(async (req, res) => {
  const result = await pool.query(
    `${AD_SELECT} ORDER BY a.created_at DESC`
  );
  res.json(result.rows.map(mapAd));
}));

app.get("/api/ads/:id", asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Неверный номер объявления" });
  }

  const result = await pool.query(`${AD_SELECT} WHERE a.id = $1`, [id]);
  if (!result.rowCount) {
    return res.status(404).json({ error: "Объявление не найдено" });
  }

  res.json(mapAd(result.rows[0]));
}));

app.post("/api/ads", asyncRoute(async (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const city = String(body.city || "").trim() || "Москва";
  const price = Number(body.price);
  const categoryId = Number(body.category_id);
  const image = typeof body.image === "string" && body.image
    ? body.image
    : "assets/img/placeholder.svg";

  if (title.length < 5) {
    return res.status(400).json({ error: "Заголовок должен быть не короче 5 символов" });
  }
  if (description.length < 20) {
    return res.status(400).json({ error: "Описание должно быть не короче 20 символов" });
  }
  if (!Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ error: "Укажите корректную цену" });
  }
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return res.status(400).json({ error: "Выберите категорию" });
  }

  let userId = body.user_id ? Number(body.user_id) : null;

  if (userId) {
    const user = await pool.query("SELECT id FROM users WHERE id = $1", [userId]);
    if (!user.rowCount) {
      return res.status(400).json({ error: "Пользователь не найден" });
    }
  } else {
    const guestName = String(body.name || "").trim();
    const guestPhone = String(body.phone || "").trim();

    if (guestName.length < 2 || guestPhone.length < 10) {
      return res.status(400).json({ error: "Укажите имя и телефон продавца" });
    }

    const email = `guest-${Date.now()}-${Math.floor(Math.random() * 10000)}@local`;
    const guest = await pool.query(
      `INSERT INTO users (name, email, password, contact)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [guestName, email, "", guestPhone]
    );
    userId = guest.rows[0].id;
  }

  let createdId;

  try {
    const created = await pool.query(
      `INSERT INTO ads
         (user_id, category_id, title, price, status, description, image, city)
       VALUES ($1, $2, $3, $4, 'active', $5, $6, $7)
       RETURNING id`,
      [userId, categoryId, title, price, description, image, city]
    );
    createdId = created.rows[0].id;
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ error: "Категория не найдена" });
    }
    throw error;
  }

  const result = await pool.query(`${AD_SELECT} WHERE a.id = $1`, [createdId]);
  res.status(201).json(mapAd(result.rows[0]));
}));

app.post("/api/register", asyncRoute(async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const contact = String(body.phone || "").trim();
  const phoneDigits = contact.replace(/\D/g, "");

  if (name.length < 2) {
    return res.status(400).json({ error: "Укажите ваше имя" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: "Введите корректный email" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Пароль должен содержать минимум 6 символов" });
  }
  if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
    return res.status(400).json({ error: "Введите корректный телефон" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, contact)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, contact`,
      [name, email, password, contact]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Аккаунт с таким email уже существует" });
    }
    throw error;
  }
}));

app.post("/api/login", asyncRoute(async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || "").trim();
  const password = String(body.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Введите email и пароль" });
  }

  const result = await pool.query(
    `SELECT id, name, email, contact
     FROM users
     WHERE LOWER(email) = LOWER($1) AND password = $2`,
    [email, password]
  );

  if (!result.rowCount) {
    return res.status(401).json({ error: "Неверный email или пароль" });
  }

  res.json({ user: result.rows[0] });
}));

/* ---------- Статические файлы ---------- */

app.use(express.static(path.join(__dirname)));

app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Запрос не найден" });
  }
  res.status(404).send("404 — страница не найдена");
});

/* ---------- Ошибки ---------- */

app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Некорректный JSON" });
  }

  res.status(500).json({ error: "Ошибка сервера" });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Сайт: http://localhost:${PORT}`);
});

pool.query("SELECT 1")
  .then(() => console.log("PostgreSQL: подключение установлено"))
  .catch((error) => {
    console.error("PostgreSQL недоступен:", error.message);
    console.error("Проверьте .env, что PostgreSQL запущен и база baraholka создана.");
  });
