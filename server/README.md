# IT-Live LMS — server

REST API для учебной платформы: роли, админы, учителя, логин, категории, курсы, секции и уроки.

**Стек:** Node.js, Express 5, PostgreSQL (`pg`), argon2 (хеш паролей), JWT.
Без Docker — база создаётся в pgAdmin.

## Как запустить

1. **База.** В pgAdmin: `Databases → Create → Database`, имя `it_live_lms`.
   Открой Query Tool на этой базе, вставь весь [`database/init.sql`](database/init.sql) и запусти (F5).
   Создадутся все таблицы, роли `admin` / `teacher` и демо-данные.

2. **`.env`.** Скопируй `.env.example` в `.env` в папке `server` — впиши свои данные от Postgres:

   ```env
   DB_HOST = localhost
   DB_USER = postgres
   DB_PASSWORD = твой_пароль
   DB_NAME = it_live_lms
   DB_PORT = 5432

   JWT_SECRET = любая_длинная_строка
   PORT = 4000
   ```

3. **Зависимости и запуск.** Открой терминал в папке `server`. Требуется Node.js 22 или новее:

   ```bash
   npm install
   npm run dev
   ```

   В консоли должно появиться `Server is running on port 4000`.
   Проверка: открой http://localhost:4000/api/health → `{"status":"OK"}`.

4. **Postman.** `Import` → файл [`postman/IT-Live-LMS.postman_collection.json`](postman/IT-Live-LMS.postman_collection.json).
   Запросы идут по порядку и передают друг другу id, поэтому удобнее всего нажать **Run collection**.
   Папка `Cleanup` в конце удаляет всё, что создал прогон.

## Демо-аккаунты (из `init.sql`)

| Роль    | phone           | password   |
|---------|-----------------|------------|
| admin   | +998900000000   | admin123   |
| teacher | +998900000001   | admin123   |

## API (`/api/v1`)

| Ресурс | Эндпоинты |
|---|---|
| Роли | `GET/POST /roles`, `PUT/DELETE /roles/:id` |
| Админы | `GET/POST /admins`, `PUT /admins/:id` |
| Учителя | `GET/POST /teachers`, `PUT /teachers/:id` |
| Удалить пользователя | `DELETE /users/:id` |
| Логин | `POST /auth/login` → `accessToken`, `refreshToken` |
| Категории | `GET/POST /categories`, `GET/PUT/DELETE /categories/:id` |
| Курсы | `GET/POST /courses` (`?category_id=`, `?teacher_id=`), `GET/PUT/DELETE /courses/:id` |
| Секции | `GET/POST /sections` (`?course_id=`), `GET/PUT/DELETE /sections/:id` |
| Уроки | `GET/POST /lessons` (`?section_id=`), `GET/PUT/DELETE /lessons/:id` |

- `PUT` — частичное обновление: отправляй только поля, которые меняешь.
- `GET /courses/:id` возвращает курс целиком: секции, а внутри них уроки.
- Удалил курс → удалились его секции и уроки. Категорию с курсами удалить нельзя.

## Структура

```
server/
├── database/init.sql      # вся база: таблицы, триггеры, роли, демо-данные
├── postman/               # коллекция для Postman
└── src/
    ├── config/db.js       # подключение к Postgres
    ├── routes/            # адреса (app.js подключает все роуты)
    ├── controllers/       # принимают запрос, отдают ответ
    └── services/          # SQL-запросы и логика
```

## Что ещё не сделано

- Проверка токена (JWT middleware) — пока все эндпоинты открыты.
- Роль студента, запись на курс, оплата.
