# IT-Live LMS — Server

REST API for a learning platform. It manages roles, administrators, teachers, login, categories, courses, sections, and lessons.

The server uses Node.js, Express 5, PostgreSQL (`pg`), Argon2 for password hashing, and JWTs. Use pgAdmin to set up the local database.

## Getting started

1. **Set up the database.** In pgAdmin, go to **Databases → Create → Database** and name the database `it_live_lms`. Open Query Tool for `it_live_lms`, paste the contents of [`database/init.sql`](database/init.sql), and click **Execute**. The script creates the tables, the `admin` and `teacher` roles, and demo data.

2. **Configure the environment.** Copy [`.env.example`](.env.example) to `.env` in the `server` directory. Use your PostgreSQL username and password, and set `JWT_SECRET` to a long, random value.

   ```env
   DB_HOST=localhost
   DB_USER=postgres
   DB_PASSWORD=your_postgresql_password
   DB_NAME=it_live_lms
   DB_PORT=5432
   JWT_SECRET=your_jwt_secret
   PORT=4000
   ```

3. **Start the server.** Install Node.js 22 or later and run these commands from the `server` directory.

   ```bash
   npm install
   npm run dev
   ```

   The terminal should display `Server is running on port 4000`. Open `http://localhost:4000/api/health` and check for `{"status":"OK"}`.

4. **Import the Postman collection.** In Postman, select **Import** and choose [`postman/IT-Live-LMS.postman_collection.json`](postman/IT-Live-LMS.postman_collection.json). Use **Run collection** to execute the requests in order. The collection passes generated IDs to later requests. The final **Cleanup (deletes)** folder removes the test data created during the run.

## Local demo accounts

[`database/init.sql`](database/init.sql) creates these accounts for local testing.

| Role | Phone | Password |
|---|---|---|
| `admin` | `+998900000000` | `admin123` |
| `teacher` | `+998900000001` | `admin123` |

## API endpoints

The base URL is `http://localhost:4000/api/v1`.

| Resource | Endpoints |
|---|---|
| Roles | `GET/POST /roles`, `PUT/DELETE /roles/:id` |
| Administrators | `GET/POST /admins`, `PUT /admins/:id` |
| Teachers | `GET/POST /teachers`, `PUT /teachers/:id` |
| User deletion | `DELETE /users/:id` |
| Login | `POST /auth/login` returns `accessToken` and `refreshToken` |
| Categories | `GET/POST /categories`, `GET/PUT/DELETE /categories/:id` |
| Courses | `GET/POST /courses`, `GET/PUT/DELETE /courses/:id`. Filter the list with `?category_id=` or `?teacher_id=`. |
| Sections | `GET/POST /sections`, `GET/PUT/DELETE /sections/:id`. Filter the list with `?course_id=`. |
| Lessons | `GET/POST /lessons`, `GET/PUT/DELETE /lessons/:id`. Filter the list with `?section_id=`. |

- `PUT` requests support partial updates. Send the fields you want to change.
- `GET /courses/:id` returns the course with its sections and their lessons.
- Deleting a course also deletes its sections and lessons. Deleting a category requires removing its courses first.

## Project structure

```text
server/
├── database/init.sql    # Database tables, triggers, roles, and demo data
├── postman/             # Postman collection
└── src/
    ├── config/db.js     # PostgreSQL connection
    ├── routes/          # Express routes registered by app.js
    ├── controllers/     # Request handlers and responses
    └── services/        # SQL queries and business logic
```

## Current limitations

- Login issues JWTs. API endpoints are currently accessible without token verification.
- The student role, course enrollment, and payments are still pending.
