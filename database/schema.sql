-- ============================================================
-- Толкучка — схема базы данных PostgreSQL
-- Три таблицы: users, categories, ads
--
-- ВНИМАНИЕ: скрипт пересоздаёт таблицы.
-- Не запускайте его на базе с данными, которые нужно сохранить.
-- ============================================================

DROP TABLE IF EXISTS ads CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Пользователи сайта
CREATE TABLE users (
    id       SERIAL PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    contact  VARCHAR(30)  NOT NULL
);

-- Категории товаров
CREATE TABLE categories (
    id    SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL UNIQUE
);

-- Объявления
CREATE TABLE ads (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    title       VARCHAR(200) NOT NULL,
    price       NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    status      VARCHAR(20) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'sold')),
    -- Дополнительные поля, необходимые страницам сайта:
    description TEXT NOT NULL DEFAULT '',
    image       TEXT,
    city        VARCHAR(100) NOT NULL DEFAULT 'Москва',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Пояснение по статусам: active — продаётся, sold — продано.

-- Индексы для поиска и фильтрации
CREATE INDEX idx_ads_user_id     ON ads (user_id);
CREATE INDEX idx_ads_category_id ON ads (category_id);
CREATE INDEX idx_ads_status      ON ads (status);
CREATE INDEX idx_ads_created_at  ON ads (created_at DESC);

COMMENT ON TABLE users IS 'Зарегистрированные пользователи сайта';
COMMENT ON TABLE categories IS 'Категории товаров';
COMMENT ON TABLE ads IS 'Объявления о продаже товаров';
COMMENT ON COLUMN ads.user_id IS 'Продавец: ссылка на users.id';
COMMENT ON COLUMN ads.category_id IS 'Категория: ссылка на categories.id';
COMMENT ON COLUMN ads.status IS 'active — продаётся, sold — продано';
