import pool from "../config/db.js";

class SectionService {
    // /sections?course_id=1 — секции одного курса
    async getSections(req) {
        try {
            const { course_id } = req.query;

            const result = await pool.query(
                `SELECT * FROM sections
                WHERE ($1::int IS NULL OR course_id = $1)
                ORDER BY course_id, order_index, id`,
                [course_id ?? null]
            );

            return {
                status: 200,
                message: "Sections fetched successfully",
                data: result.rows,
            };
        } catch (error) {
            console.error("Error fetching sections:", error);
            throw error;
        }
    }

    async getSectionById(req) {
        try {
            const { id } = req.params;

            const section = await pool.query("SELECT * FROM sections WHERE id = $1", [id]);
            if (!section.rows.length) {
                return { status: 404, message: "Section not found" };
            }

            const lessons = await pool.query(
                "SELECT * FROM lessons WHERE section_id = $1 ORDER BY order_index, id",
                [id]
            );

            return {
                status: 200,
                message: "Section fetched successfully",
                data: { ...section.rows[0], lessons: lessons.rows },
            };
        } catch (error) {
            console.error("Error fetching section:", error);
            throw error;
        }
    }

    async createSection(req) {
        try {
            const { course_id, title, order_index } = req.body;

            if (!course_id || !title) {
                return { status: 400, message: "course_id and title are required" };
            }

            const course = await pool.query("SELECT id FROM courses WHERE id = $1", [course_id]);
            if (!course.rows.length) {
                return { status: 404, message: "Course not found" };
            }

            // Если порядок не указан — ставим секцию в конец курса
            const result = await pool.query(
                `INSERT INTO sections (course_id, title, order_index)
                VALUES ($1, $2, COALESCE($3, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM sections WHERE course_id = $1)))
                RETURNING *`,
                [course_id, title.trim(), order_index ?? null]
            );

            return {
                status: 201,
                message: "Section created successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error creating section:", error);
            throw error;
        }
    }

    async updateSection(req) {
        try {
            const { id } = req.params;
            const { title, order_index, status } = req.body;

            const sectionExists = await pool.query("SELECT * FROM sections WHERE id = $1", [id]);
            if (!sectionExists.rows.length) {
                return { status: 404, message: "Section not found" };
            }

            const result = await pool.query(
                `UPDATE sections SET
                    title = COALESCE($1, title),
                    order_index = COALESCE($2, order_index),
                    status = COALESCE($3, status),
                    updated_at = NOW()
                WHERE id = $4 RETURNING *`,
                [title?.trim() ?? null, order_index ?? null, status ?? null, id]
            );

            return {
                status: 200,
                message: "Section updated successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error updating section:", error);
            throw error;
        }
    }

    async deleteSection(req) {
        try {
            const { id } = req.params;

            const sectionExists = await pool.query("SELECT * FROM sections WHERE id = $1", [id]);
            if (!sectionExists.rows.length) {
                return { status: 404, message: "Section not found" };
            }

            // Уроки секции удалятся сами (ON DELETE CASCADE)
            const result = await pool.query("DELETE FROM sections WHERE id = $1 RETURNING *", [id]);

            return {
                status: 200,
                message: "Section deleted successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error deleting section:", error);
            throw error;
        }
    }
}

const sectionService = new SectionService();
export default sectionService;
