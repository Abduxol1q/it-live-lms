import categoryService from "../services/category.js";

class CategoryController {
    async getCategories(req, res) {
        try {
            const resData = await categoryService.getCategories(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching categories:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async getCategoryById(req, res) {
        try {
            const resData = await categoryService.getCategoryById(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching category:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createCategory(req, res) {
        try {
            const resData = await categoryService.createCategory(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error creating category:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateCategory(req, res) {
        try {
            const resData = await categoryService.updateCategory(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error updating category:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteCategory(req, res) {
        try {
            const resData = await categoryService.deleteCategory(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error deleting category:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const categoryController = new CategoryController();
export default categoryController;
