import express from "express";
import lessonController from "../controllers/lesson.js";

const router = express.Router();

router
    .get("/", lessonController.getLessons)
    .get("/:id", lessonController.getLessonById)
    .post("/", lessonController.createLesson)
    .put("/:id", lessonController.updateLesson)
    .delete("/:id", lessonController.deleteLesson)

export default router;
