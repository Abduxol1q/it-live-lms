import pool from "../config/db.js";

class CategoryService {
    async getCategories() {
        try {
            const result = await pool.query(
                `SELECT categories.*, COUNT(courses.id)::int AS courses_count
                FROM categories
                LEFT JOIN courses ON courses.category_id = categories.id
                GROUP BY categories.id
                ORDER BY categories.id`
            );

            return {
                status: 200,
                message: "Categories fetched successfully",
                data: result.rows,
            };
        } catch (error) {
            console.error("Error fetching categories:", error);
            throw error;
        }
    }

    async getCategoryById(req) {
        try {
            const { id } = req.params;

            const category = await pool.query("SELECT * FROM categories WHERE id = $1", [id]);
            if (!category.rows.length) {
                return { status: 404, message: "Category not found" };
            }

            const courses = await pool.query(
                "SELECT * FROM courses WHERE category_id = $1 ORDER BY id",
                [id]
            );

            return {
                status: 200,
                message: "Category fetched successfully",
                data: { ...category.rows[0], courses: courses.rows },
            };
        } catch (error) {
            console.error("Error fetching category:", error);
            throw error;
        }
    }

    async createCategory(req) {
        try {
            let { name } = req.body;

            if (!name || !name.trim()) {
                return { status: 400, message: "Category name is required" };
            }
            name = name.trim();

            const ifCategoryExists = await pool.query(
                "SELECT * FROM categories WHERE LOWER(name) = LOWER($1)",
                [name]
            );
            if (ifCategoryExists.rows.length) {
                return { status: 400, message: "Category already exists" };
            }

            const result = await pool.query(
                "INSERT INTO categories (name) VALUES ($1) RETURNING *",
                [name]
            );

            return {
                status: 201,
                message: "Category created successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error creating category:", error);
            throw error;
        }
    }

    async updateCategory(req) {
        try {
            const { id } = req.params;
            let { name, status } = req.body;

            const categoryExists = await pool.query("SELECT * FROM categories WHERE id = $1", [id]);
            if (!categoryExists.rows.length) {
                return { status: 404, message: "Category not found" };
            }

            if (name) {
                name = name.trim();
                const nameTaken = await pool.query(
                    "SELECT * FROM categories WHERE LOWER(name) = LOWER($1) AND id <> $2",
                    [name, id]
                );
                if (nameTaken.rows.length) {
                    return { status: 400, message: "Category with the same name already exists" };
                }
            }

            const result = await pool.query(
                `UPDATE categories SET
                    name = COALESCE($1, name),
                    status = COALESCE($2, status),
                    updated_at = NOW()
                WHERE id = $3 RETURNING *`,
                [name ?? null, status ?? null, id]
            );

            return {
                status: 200,
                message: "Category updated successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error updating category:", error);
            throw error;
        }
    }

    async deleteCategory(req) {
        try {
            const { id } = req.params;

            const categoryExists = await pool.query("SELECT * FROM categories WHERE id = $1", [id]);
            if (!categoryExists.rows.length) {
                return { status: 404, message: "Category not found" };
            }

            const hasCourses = await pool.query("SELECT id FROM courses WHERE category_id = $1 LIMIT 1", [id]);
            if (hasCourses.rows.length) {
                return { status: 400, message: "Category has courses. Move or delete them first" };
            }

            const result = await pool.query("DELETE FROM categories WHERE id = $1 RETURNING *", [id]);

            return {
                status: 200,
                message: "Category deleted successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error deleting category:", error);
            throw error;
        }
    }
}

const categoryService = new CategoryService();
export default categoryService;
