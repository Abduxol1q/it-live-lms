-- =====================================================================
--  IT-Live LMS — полная база данных (PostgreSQL 14+)
--
--  Как развернуть:
--    1. В pgAdmin создать базу:  Databases → Create → Database → it_live_lms
--    2. Открыть Query Tool на этой базе, вставить весь файл и запустить (F5)
--    3. В server/.env указать свои DB_USER / DB_PASSWORD / DB_NAME
--
--  Файл можно запускать повторно — ничего не сломается и не задублируется.
--
--  Демо-вход (POST /api/v1/auth/login):
--    админ   — phone: +998900000000   password: admin123
--    учитель — phone: +998900000001   password: admin123
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Функция: при любом UPDATE сама ставит updated_at = NOW()
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


-- ---------------------------------------------------------------------
-- 2. Таблицы
-- ---------------------------------------------------------------------

-- Роли: admin, teacher ...
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) CONSTRAINT roles_name_unique UNIQUE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Пользователи (и админы, и учителя — различаются по role_id)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    email VARCHAR(255) CONSTRAINT users_email_unique UNIQUE,
    phone VARCHAR(255) NOT NULL CONSTRAINT users_phone_unique UNIQUE,
    fullname VARCHAR(255) NOT NULL,
    password TEXT NOT NULL,              -- argon2-хеш, не сам пароль
    status VARCHAR DEFAULT 'active',
    photo VARCHAR(255),
    -- поля профиля учителя
    job VARCHAR(255),
    experience INTEGER,
    website VARCHAR(255),
    portfolio TEXT,
    info TEXT,
    facebook VARCHAR(255),
    telegram VARCHAR(255),
    linkedin VARCHAR(255),
    instagram VARCHAR(255),
    github VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Категории курсов
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Курсы
CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    -- RESTRICT: нельзя удалить категорию, пока в ней есть курсы
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    -- SET NULL: если учителя удалили, курс остаётся без учителя
    teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image VARCHAR(255),
    price NUMERIC(12, 2) NOT NULL DEFAULT 0,
    level VARCHAR(20) DEFAULT 'beginner',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Секции (модули) курса
CREATE TABLE IF NOT EXISTS sections (
    id SERIAL PRIMARY KEY,
    -- CASCADE: удалили курс -> удалились его секции
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Уроки внутри секции
CREATE TABLE IF NOT EXISTS lessons (
    id SERIAL PRIMARY KEY,
    -- CASCADE: удалили секцию -> удалились её уроки
    section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_url VARCHAR(500),
    duration INTEGER,                        -- в минутах
    order_index INTEGER NOT NULL DEFAULT 1,
    is_free BOOLEAN NOT NULL DEFAULT false,  -- бесплатный превью-урок
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ---------------------------------------------------------------------
-- 3. Триггеры updated_at для всех таблиц
-- ---------------------------------------------------------------------
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON users
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON sections
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trigger_set_updated_at BEFORE UPDATE ON lessons
    FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION set_updated_at();


-- ---------------------------------------------------------------------
-- 4. Обязательные данные — без ролей сервер не может создать admin/teacher
-- ---------------------------------------------------------------------
INSERT INTO roles (name) VALUES ('admin'), ('teacher')
ON CONFLICT (name) DO NOTHING;


-- ---------------------------------------------------------------------
-- 5. Демо-данные (можно удалить этот блок, если не нужны)
--    Пароль у обоих пользователей: admin123
-- ---------------------------------------------------------------------
INSERT INTO users (role_id, fullname, phone, password)
VALUES (
    (SELECT id FROM roles WHERE name = 'admin'),
    'Demo Admin',
    '+998900000000',
    '$argon2id$v=19$m=65536,t=3,p=4$0PNHBc902YESKYz+wY52/Q$21YWgmE4Bom52wO29z1on2jMMAGcnhw2KlsLedg2vD4'
)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO users (role_id, fullname, phone, password, job, experience, info, github, telegram)
VALUES (
    (SELECT id FROM roles WHERE name = 'teacher'),
    'Demo Teacher',
    '+998900000001',
    '$argon2id$v=19$m=65536,t=3,p=4$0PNHBc902YESKYz+wY52/Q$21YWgmE4Bom52wO29z1on2jMMAGcnhw2KlsLedg2vD4',
    'Frontend developer',
    4,
    'Преподаёт HTML, CSS и JavaScript',
    'https://github.com/example',
    '@example'
)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO categories (name) VALUES ('Frontend'), ('Backend')
ON CONFLICT (name) DO NOTHING;

-- Курс добавляется только если его ещё нет
INSERT INTO courses (category_id, teacher_id, title, description, price, level)
SELECT
    (SELECT id FROM categories WHERE name = 'Frontend'),
    (SELECT id FROM users WHERE phone = '+998900000001'),
    'JavaScript с нуля',
    'Основы JavaScript для начинающих',
    300000,
    'beginner'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title = 'JavaScript с нуля');

-- Секции и уроки демо-курса (добавляются только если у курса ещё нет секций)
DO $$
DECLARE
    v_course_id  INTEGER;
    v_section_1  INTEGER;
    v_section_2  INTEGER;
BEGIN
    SELECT id INTO v_course_id FROM courses WHERE title = 'JavaScript с нуля';

    IF v_course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM sections WHERE course_id = v_course_id) THEN
        INSERT INTO sections (course_id, title, order_index)
        VALUES (v_course_id, 'Введение', 1) RETURNING id INTO v_section_1;

        INSERT INTO sections (course_id, title, order_index)
        VALUES (v_course_id, 'Переменные и типы данных', 2) RETURNING id INTO v_section_2;

        INSERT INTO lessons (section_id, title, description, duration, order_index, is_free) VALUES
            (v_section_1, 'Знакомство с курсом',   'Что будем изучать',          5,  1, true),
            (v_section_1, 'Установка VS Code',      'Настраиваем рабочее место', 10,  2, false),
            (v_section_2, 'let, const и var',       'Как объявлять переменные',  15,  1, false),
            (v_section_2, 'Типы данных',            'string, number, boolean...', 20, 2, false);
    END IF;
END;
$$;
