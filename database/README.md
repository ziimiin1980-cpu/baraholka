# База данных PostgreSQL

База данных состоит ровно из **трёх таблиц**, как требует задание:

- `users` — пользователи;
- `categories` — категории товаров;
- `ads` — объявления.

## Статус

Схема проверена на PostgreSQL 18.6: созданы три таблицы, загружены 3 пользователя,
8 категорий и 14 объявлений. Проверены внешние ключи, ограничения `CHECK` и запросы с `JOIN`.

Сайт подключён к базе через `server.js`: регистрация, вход и объявления сохраняются в PostgreSQL.
На машине автора база `baraholka` уже создана. На другом компьютере выполните команды ниже
или используйте портативный запуск с флешки.

## Файлы

| Файл | Назначение |
| --- | --- |
| `schema.sql` | создание таблиц, связей, ограничений и индексов |
| `seed.sql` | демонстрационные данные: 3 пользователя, 8 категорий, 14 объявлений |
| `queries.sql` | примеры запросов для проверки и показа преподавателю |

## Связи

```mermaid
erDiagram
    users ||--o{ ads : "user_id"
    categories ||--o{ ads : "category_id"

    users {
        int id PK
        varchar name
        varchar email
        varchar password
        varchar contact
    }

    categories {
        int id PK
        varchar title
    }

    ads {
        int id PK
        int user_id FK
        int category_id FK
        varchar title
        numeric price
        varchar status
    }
```

- `ads.user_id → users.id` — кто продаёт;
- `ads.category_id → categories.id` — к какой категории относится товар.

При удалении пользователя его объявления удаляются (`ON DELETE CASCADE`).
Категорию, к которой привязаны объявления, удалить нельзя (`ON DELETE RESTRICT`).

## Параметры подключения

| Параметр | Обычный запуск | Портативный запуск |
| --- | --- | --- |
| Хост | `localhost` | `127.0.0.1` |
| Порт | `5432` | `5433` |
| База данных | `baraholka` | `baraholka` |
| Пользователь | `postgres` | `postgres` |
| Пароль | задан при установке PostgreSQL | не нужен (trust, только локально) |

Для обычного запуска параметры записываются в файл `.env` (пример — `.env.example`).
Для флешки `start.bat` сам задаёт порт `5433` и запускает портативный PostgreSQL.

## Как создать базу

PostgreSQL уже установлен. В текущем окружении сервер установлен в `D:\postgresql`,
а `psql` не добавлен в `PATH`, поэтому используется полный путь.

Откройте PowerShell в папке проекта.

### 1. Создать базу данных

```powershell
& "D:\postgresql\bin\psql.exe" -U postgres -c "CREATE DATABASE baraholka;"
```

`psql` запросит пароль пользователя `postgres` — тот, который был задан при установке PostgreSQL.

### 2. Создать таблицы

```powershell
& "D:\postgresql\bin\psql.exe" -U postgres -d baraholka -f database/schema.sql
```

### 3. Загрузить демо-данные

```powershell
& "D:\postgresql\bin\psql.exe" -U postgres -d baraholka -f database/seed.sql
```

### 4. Проверить запросы

```powershell
& "D:\postgresql\bin\psql.exe" -U postgres -d baraholka -f database/queries.sql
```

Можно также открыть файлы в **pgAdmin**: Query Tool → Open file → Execute.

## Портативный режим

Для запуска на компьютере без установленного PostgreSQL используется папка `portable`:

- `start.bat` запускает PostgreSQL на порту `5433` и создаёт базу при первом запуске;
- `stop.bat` останавливает базу и сайт;
- `show-db.bat` показывает таблицы, структуру `ads` и примеры запросов.

Пароль для портативной базы не нужен: доступ разрешён только с `127.0.0.1`.
Данные хранятся в `portable/pgdata` на флешке.

## Проверка структуры

Войдите в базу:

```powershell
& "D:\postgresql\bin\psql.exe" -U postgres -d baraholka
```

Команды внутри `psql`:

```sql
\dt
\d users
\d categories
\d ads
```

Ожидаемый результат после `seed.sql`:

| Таблица | Строк |
| --- | --- |
| `users` | 3 |
| `categories` | 8 |
| `ads` | 14 |

Из 14 объявлений: 12 со статусом `active` (продаётся) и 2 со статусом `sold` (продано).

## Поля таблиц

### users

| Поле | Тип | Ограничения |
| --- | --- | --- |
| `id` | SERIAL | PRIMARY KEY |
| `name` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE |
| `password` | VARCHAR(255) | NOT NULL |
| `contact` | VARCHAR(30) | NOT NULL |

### categories

| Поле | Тип | Ограничения |
| --- | --- | --- |
| `id` | SERIAL | PRIMARY KEY |
| `title` | VARCHAR(100) | NOT NULL, UNIQUE |

### ads

| Поле | Тип | Ограничения |
| --- | --- | --- |
| `id` | SERIAL | PRIMARY KEY |
| `user_id` | INTEGER | NOT NULL, FK → `users.id` |
| `category_id` | INTEGER | NOT NULL, FK → `categories.id` |
| `title` | VARCHAR(200) | NOT NULL |
| `price` | NUMERIC(12,2) | NOT NULL, CHECK ≥ 0 |
| `status` | VARCHAR(20) | NOT NULL, `active` / `sold` |
| `description` | TEXT | NOT NULL, по умолчанию `''` |
| `image` | TEXT | путь к фото |
| `city` | VARCHAR(100) | NOT NULL, по умолчанию `Москва` |
| `created_at` | TIMESTAMPTZ | NOT NULL, по умолчанию `NOW()` |

Обязательные поля из задания — `id`, `user_id`, `category_id`, `title`, `price`, `status`.
Поля `description`, `image`, `city`, `created_at` добавлены потому, что они уже используются
на страницах сайта: описание и фото нужны карточке объявления, дата — сортировке,
город — отображению продавца.

## Статусы

- `active` — продаётся (на сайте подпись «Продаётся»);
- `sold` — продано (на сайте подпись «Продано»).

## Важно

Пароли в `seed.sql` хранятся в открытом виде только для учебной демонстрации.
В реальном проекте в поле `password` должен храниться хеш (например, bcrypt/argon2),
а подключение к PostgreSQL — использовать параметризованные запросы.

Сайт получает данные через API в `server.js`, а в `localStorage` хранится только текущая сессия.
При обычном запуске используется PostgreSQL на порту `5432`, при запуске с флешки — портативный
PostgreSQL на порту `5433`.
