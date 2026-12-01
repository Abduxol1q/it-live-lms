import pool from "../config/db.js";

// Учитель должен существовать и иметь роль teacher
async function checkTeacher(teacherId) {
    const teacher = await pool.query(
        "SELECT id FROM users WHERE id = $1 AND role_id = (SELECT id FROM roles WHERE name = 'teacher')",
        [teacherId]
    );
    return teacher.rows.length > 0;
}

class CourseService {
    async getCourses(req) {
        try {
            // Необязательные фильтры: /courses?category_id=1&teacher_id=2
            const { category_id, teacher_id } = req.query;

            const result = await pool.query(
                `SELECT courses.*,
                    categories.name AS category_name,
                    users.fullname AS teacher_name
                FROM courses
                JOIN categories ON categories.id = courses.category_id
                LEFT JOIN users ON users.id = courses.teacher_id
                WHERE ($1::int IS NULL OR courses.category_id = $1)
                  AND ($2::int IS NULL OR courses.teacher_id = $2)
                ORDER BY courses.id`,
                [category_id ?? null, teacher_id ?? null]
            );

            return {
                status: 200,
                message: "Courses fetched successfully",
                data: result.rows,
            };
        } catch (error) {
            console.error("Error fetching courses:", error);
            throw error;
        }
    }

    // Курс целиком: секции, а внутри каждой — уроки
    async getCourseById(req) {
        try {
            const { id } = req.params;

            const course = await pool.query(
                `SELECT courses.*,
                    categories.name AS category_name,
                    users.fullname AS teacher_name
                FROM courses
                JOIN categories ON categories.id = courses.category_id
                LEFT JOIN users ON users.id = courses.teacher_id
                WHERE courses.id = $1`,
                [id]
            );
            if (!course.rows.length) {
                return { status: 404, message: "Course not found" };
            }

            const sections = await pool.query(
                "SELECT * FROM sections WHERE course_id = $1 ORDER BY order_index, id",
                [id]
            );
            const lessons = await pool.query(
                `SELECT lessons.* FROM lessons
                JOIN sections ON sections.id = lessons.section_id
                WHERE sections.course_id = $1
                ORDER BY lessons.order_index, lessons.id`,
                [id]
            );

            const sectionsWithLessons = sections.rows.map(section => ({
                ...section,
                lessons: lessons.rows.filter(lesson => lesson.section_id === section.id),
            }));

            return {
                status: 200,
                message: "Course fetched successfully",
                data: { ...course.rows[0], sections: sectionsWithLessons },
            };
        } catch (error) {
            console.error("Error fetching course:", error);
            throw error;
        }
    }

    async createCourse(req) {
        try {
            const { category_id, teacher_id, title, description, image, price, level } = req.body;

            if (!title || !category_id) {
                return { status: 400, message: "Title and category_id are required" };
            }

            const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id]);
            if (!category.rows.length) {
                return { status: 404, message: "Category not found" };
            }

            if (teacher_id && !(await checkTeacher(teacher_id))) {
                return { status: 404, message: "Teacher not found" };
            }

            const result = await pool.query(
                `INSERT INTO courses (category_id, teacher_id, title, description, image, price, level)
                VALUES ($1, $2, $3, $4, $5, COALESCE($6, 0), COALESCE($7, 'beginner')) RETURNING *`,
                [
                    category_id,
                    teacher_id ?? null,
                    title.trim(),
                    description ?? null,
                    image ?? null,
                    price ?? null,
                    level ?? null,
                ]
            );

            return {
                status: 201,
                message: "Course created successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error creating course:", error);
            throw error;
        }
    }

    async updateCourse(req) {
        try {
            const { id } = req.params;
            const { category_id, teacher_id, title, description, image, price, level, status } = req.body;

            const courseExists = await pool.query("SELECT * FROM courses WHERE id = $1", [id]);
            if (!courseExists.rows.length) {
                return { status: 404, message: "Course not found" };
            }

            if (category_id) {
                const category = await pool.query("SELECT id FROM categories WHERE id = $1", [category_id]);
                if (!category.rows.length) {
                    return { status: 404, message: "Category not found" };
                }
            }

            if (teacher_id && !(await checkTeacher(teacher_id))) {
                return { status: 404, message: "Teacher not found" };
            }

            const result = await pool.query(
                `UPDATE courses SET
                    category_id = COALESCE($1, category_id),
                    teacher_id = COALESCE($2, teacher_id),
                    title = COALESCE($3, title),
                    description = COALESCE($4, description),
                    image = COALESCE($5, image),
                    price = COALESCE($6, price),
                    level = COALESCE($7, level),
                    status = COALESCE($8, status),
                    updated_at = NOW()
                WHERE id = $9 RETURNING *`,
                [
                    category_id ?? null,
                    teacher_id ?? null,
                    title?.trim() ?? null,
                    description ?? null,
                    image ?? null,
                    price ?? null,
                    level ?? null,
                    status ?? null,
                    id,
                ]
            );

            return {
                status: 200,
                message: "Course updated successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error updating course:", error);
            throw error;
        }
    }

    async deleteCourse(req) {
        try {
            const { id } = req.params;

            const courseExists = await pool.query("SELECT * FROM courses WHERE id = $1", [id]);
            if (!courseExists.rows.length) {
                return { status: 404, message: "Course not found" };
            }

            // Секции и уроки удалятся сами (ON DELETE CASCADE)
            const result = await pool.query("DELETE FROM courses WHERE id = $1 RETURNING *", [id]);

            return {
                status: 200,
                message: "Course deleted successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error deleting course:", error);
            throw error;
        }
    }
}

const courseService = new CourseService();
export default courseService;
