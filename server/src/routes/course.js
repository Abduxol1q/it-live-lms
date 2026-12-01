import express from "express";
import courseController from "../controllers/course.js";

const router = express.Router();

router
    .get("/", courseController.getCourses)
    .get("/:id", courseController.getCourseById)
    .post("/", courseController.createCourse)
    .put("/:id", courseController.updateCourse)
    .delete("/:id", courseController.deleteCourse)

export default router;
