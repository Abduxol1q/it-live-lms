import express from "express";
import sectionController from "../controllers/section.js";

const router = express.Router();

router
    .get("/", sectionController.getSections)
    .get("/:id", sectionController.getSectionById)
    .post("/", sectionController.createSection)
    .put("/:id", sectionController.updateSection)
    .delete("/:id", sectionController.deleteSection)

export default router;
