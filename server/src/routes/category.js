import express from "express";
import categoryController from "../controllers/category.js";

const router = express.Router();

router
    .get("/", categoryController.getCategories)
    .get("/:id", categoryController.getCategoryById)
    .post("/", categoryController.createCategory)
    .put("/:id", categoryController.updateCategory)
    .delete("/:id", categoryController.deleteCategory)

export default router;
