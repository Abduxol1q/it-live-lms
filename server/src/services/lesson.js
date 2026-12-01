import pool from "../config/db.js";

class LessonService {
    // /lessons?section_id=1 — уроки одной секции
    async getLessons(req) {
        try {
            const { section_id } = req.query;

            const result = await pool.query(
                `SELECT * FROM lessons
                WHERE ($1::int IS NULL OR section_id = $1)
                ORDER BY section_id, order_index, id`,
                [section_id ?? null]
            );

            return {
                status: 200,
                message: "Lessons fetched successfully",
                data: result.rows,
            };
        } catch (error) {
            console.error("Error fetching lessons:", error);
            throw error;
        }
    }

    async getLessonById(req) {
        try {
            const { id } = req.params;

            const lesson = await pool.query("SELECT * FROM lessons WHERE id = $1", [id]);
            if (!lesson.rows.length) {
                return { status: 404, message: "Lesson not found" };
            }

            return {
                status: 200,
                message: "Lesson fetched successfully",
                data: lesson.rows[0],
            };
        } catch (error) {
            console.error("Error fetching lesson:", error);
            throw error;
        }
    }

    async createLesson(req) {
        try {
            const { section_id, title, description, video_url, duration, order_index, is_free } = req.body;

            if (!section_id || !title) {
                return { status: 400, message: "section_id and title are required" };
            }

            const section = await pool.query("SELECT id FROM sections WHERE id = $1", [section_id]);
            if (!section.rows.length) {
                return { status: 404, message: "Section not found" };
            }

            // Если порядок не указан — ставим урок в конец секции
            const result = await pool.query(
                `INSERT INTO lessons (section_id, title, description, video_url, duration, order_index, is_free)
                VALUES ($1, $2, $3, $4, $5,
                    COALESCE($6, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM lessons WHERE section_id = $1)),
                    COALESCE($7, false))
                RETURNING *`,
                [
                    section_id,
                    title.trim(),
                    description ?? null,
                    video_url ?? null,
                    duration ?? null,
                    order_index ?? null,
                    is_free ?? null,
                ]
            );

            return {
                status: 201,
                message: "Lesson created successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error creating lesson:", error);
            throw error;
        }
    }

    async updateLesson(req) {
        try {
            const { id } = req.params;
            const { section_id, title, description, video_url, duration, order_index, is_free, status } = req.body;

            const lessonExists = await pool.query("SELECT * FROM lessons WHERE id = $1", [id]);
            if (!lessonExists.rows.length) {
                return { status: 404, message: "Lesson not found" };
            }

            // Урок можно перенести в другую секцию
            if (section_id) {
                const section = await pool.query("SELECT id FROM sections WHERE id = $1", [section_id]);
                if (!section.rows.length) {
                    return { status: 404, message: "Section not found" };
                }
            }

            const result = await pool.query(
                `UPDATE lessons SET
                    section_id = COALESCE($1, section_id),
                    title = COALESCE($2, title),
                    description = COALESCE($3, description),
                    video_url = COALESCE($4, video_url),
                    duration = COALESCE($5, duration),
                    order_index = COALESCE($6, order_index),
                    is_free = COALESCE($7, is_free),
                    status = COALESCE($8, status),
                    updated_at = NOW()
                WHERE id = $9 RETURNING *`,
                [
                    section_id ?? null,
                    title?.trim() ?? null,
                    description ?? null,
                    video_url ?? null,
                    duration ?? null,
                    order_index ?? null,
                    is_free ?? null,
                    status ?? null,
                    id,
                ]
            );

            return {
                status: 200,
                message: "Lesson updated successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error updating lesson:", error);
            throw error;
        }
    }

    async deleteLesson(req) {
        try {
            const { id } = req.params;

            const lessonExists = await pool.query("SELECT * FROM lessons WHERE id = $1", [id]);
            if (!lessonExists.rows.length) {
                return { status: 404, message: "Lesson not found" };
            }

            const result = await pool.query("DELETE FROM lessons WHERE id = $1 RETURNING *", [id]);

            return {
                status: 200,
                message: "Lesson deleted successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error deleting lesson:", error);
            throw error;
        }
    }
}

const lessonService = new LessonService();
export default lessonService;
