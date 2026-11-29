-- ============================================================
-- Примеры запросов для проверки базы данных «Толкучка»
-- Запускать после schema.sql и seed.sql:
--   psql -U postgres -d baraholka -f database/queries.sql
-- ============================================================

SET client_encoding = 'UTF8';
SET TIME ZONE 'Europe/Moscow';

-- 1. Все объявления с продавцом и категорией (JOIN по двум связям)
SELECT
    a.id,
    a.title,
    a.price,
    a.status,
    a.city,
    u.name    AS seller,
    u.contact AS phone,
    c.title   AS category,
    a.created_at
FROM ads a
JOIN users u      ON u.id = a.user_id
JOIN categories c ON c.id = a.category_id
ORDER BY a.created_at DESC;

-- 2. Активные объявления в категории «Электроника»
SELECT a.id, a.title, a.price, u.name AS seller
FROM ads a
JOIN users u      ON u.id = a.user_id
JOIN categories c ON c.id = a.category_id
WHERE c.title = 'Электроника'
  AND a.status = 'active'
ORDER BY a.price;

-- 3. Количество объявлений в каждой категории
SELECT c.id, c.title, COUNT(a.id) AS ads_count
FROM categories c
LEFT JOIN ads a ON a.category_id = c.id
GROUP BY c.id, c.title
ORDER BY c.id;

-- 4. Проданные объявления
SELECT a.id, a.title, a.price, u.name AS seller
FROM ads a
JOIN users u ON u.id = a.user_id
WHERE a.status = 'sold'
ORDER BY a.created_at DESC;

-- 5. Все объявления конкретного пользователя (email — anna@example.com)
SELECT a.id, a.title, a.price, a.status, c.title AS category
FROM ads a
JOIN users u      ON u.id = a.user_id
JOIN categories c ON c.id = a.category_id
WHERE u.email = 'anna@example.com'
ORDER BY a.created_at DESC;

-- 6. Поиск объявлений по названию
SELECT a.id, a.title, a.price, a.status
FROM ads a
WHERE a.title ILIKE '%велосипед%'
ORDER BY a.created_at DESC;

-- 7. Средняя цена активных объявлений по категориям
SELECT c.title, ROUND(AVG(a.price), 2) AS avg_price
FROM ads a
JOIN categories c ON c.id = a.category_id
WHERE a.status = 'active'
GROUP BY c.id, c.title
ORDER BY c.title;
