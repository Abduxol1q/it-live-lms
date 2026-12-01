-- =====================================================================
--  IT-Live LMS ma’lumotlar bazasi (PostgreSQL 14+)
--
--  Bazani tayyorlash
--    1. pgAdmin’da Databases → Create → Database orqali it_live_lms bazasini yarating.
--    2. Shu bazada Query Tool’ni oching, fayl mazmunini joylang va F5 tugmasini bosing.
--    3. server/.env faylida DB_USER, DB_PASSWORD va DB_NAME qiymatlarini kiriting.
--
--  Skript mavjud jadvallarni saqlaydi va demo yozuvlarini qo‘shishdan oldin tekshiradi.
--
--  Demo akkauntga kirish (POST /api/v1/auth/login)
--    Admin — telefon: +998900000000, parol: admin123
--    O‘qituvchi — telefon: +998900000001, parol: admin123
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Funksiya yozuv o‘zgarganda updated_at vaqtini NOW() bilan belgilaydi.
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
-- 2. Jadvallar
-- ---------------------------------------------------------------------

-- Rollar (admin, teacher va boshqalar)
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) CONSTRAINT roles_name_unique UNIQUE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foydalanuvchilar (admin va o‘qituvchi rollari role_id orqali aniqlanadi)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    email VARCHAR(255) CONSTRAINT users_email_unique UNIQUE,
    phone VARCHAR(255) NOT NULL CONSTRAINT users_phone_unique UNIQUE,
    fullname VARCHAR(255) NOT NULL,
    password TEXT NOT NULL,              -- Parolning Argon2 xeshi
    status VARCHAR DEFAULT 'active',
    photo VARCHAR(255),
    -- O‘qituvchi profilining maydonlari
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

-- Kurs kategoriyalari
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Kurslar
CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    -- RESTRICT kategoriyada kurslar bor ekan, uni o‘chirishni bloklaydi.
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    -- SET NULL o‘qituvchi o‘chirilganda kursning teacher_id qiymatini NULL qiladi.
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

-- Kurs bo‘limlari (modullari)
CREATE TABLE IF NOT EXISTS sections (
    id SERIAL PRIMARY KEY,
    -- CASCADE kurs o‘chirilganda unga tegishli bo‘limlarni ham o‘chiradi.
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bo‘lim ichidagi darslar
CREATE TABLE IF NOT EXISTS lessons (
    id SERIAL PRIMARY KEY,
    -- CASCADE bo‘lim o‘chirilganda unga tegishli darslarni ham o‘chiradi.
    section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_url VARCHAR(500),
    duration INTEGER,                        -- Davomiylik daqiqalarda
    order_index INTEGER NOT NULL DEFAULT 1,
    is_free BOOLEAN NOT NULL DEFAULT false,  -- Bepul tanishuv darsi
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ---------------------------------------------------------------------
-- 3. Barcha jadvallar uchun updated_at triggerlari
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
-- 4. Majburiy rollar. Server admin va o‘qituvchi yaratishda shu rollardan foydalanadi.
-- ---------------------------------------------------------------------
INSERT INTO roles (name) VALUES ('admin'), ('teacher')
ON CONFLICT (name) DO NOTHING;


-- ---------------------------------------------------------------------
-- 5. Demo ma’lumotlar. Kerak bo‘lmasa, shu blokni olib tashlash mumkin.
--    Ikkala demo akkaunt paroli admin123.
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
    'HTML, CSS va JavaScript fanlaridan dars beradi',
    'https://github.com/example',
    '@example'
)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO categories (name) VALUES ('Frontend'), ('Backend')
ON CONFLICT (name) DO NOTHING;

-- Demo kurs bazada hali mavjud bo‘lmasa qo‘shiladi.
INSERT INTO courses (category_id, teacher_id, title, description, price, level)
SELECT
    (SELECT id FROM categories WHERE name = 'Frontend'),
    (SELECT id FROM users WHERE phone = '+998900000001'),
    'JavaScript noldan',
    'Boshlovchilar uchun JavaScript asoslari',
    300000,
    'beginner'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title = 'JavaScript noldan');

-- Demo kurs bo‘limlari va darslari kursda hali bo‘lim bo‘lmasa qo‘shiladi.
DO $$
DECLARE
    v_course_id  INTEGER;
    v_section_1  INTEGER;
    v_section_2  INTEGER;
BEGIN
    SELECT id INTO v_course_id FROM courses WHERE title = 'JavaScript noldan';

    IF v_course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM sections WHERE course_id = v_course_id) THEN
        INSERT INTO sections (course_id, title, order_index)
        VALUES (v_course_id, 'Kirish', 1) RETURNING id INTO v_section_1;

        INSERT INTO sections (course_id, title, order_index)
        VALUES (v_course_id, 'O‘zgaruvchilar va ma’lumot turlari', 2) RETURNING id INTO v_section_2;

        INSERT INTO lessons (section_id, title, description, duration, order_index, is_free) VALUES
            (v_section_1, 'Kurs bilan tanishuv',   'Kursda nimalarni o‘rganamiz',          5,  1, true),
            (v_section_1, 'VS Code o‘rnatish',      'Ish muhitini sozlash', 10,  2, false),
            (v_section_2, 'let, const va var',       'O‘zgaruvchilarni e’lon qilish',  15,  1, false),
            (v_section_2, 'Ma’lumot turlari',            'string, number, boolean...', 20, 2, false);
    END IF;
END;
$$;
