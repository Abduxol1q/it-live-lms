import lessonService from "../services/lesson.js";

class LessonController {
    async getLessons(req, res) {
        try {
            const resData = await lessonService.getLessons(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching lessons:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async getLessonById(req, res) {
        try {
            const resData = await lessonService.getLessonById(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching lesson:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createLesson(req, res) {
        try {
            const resData = await lessonService.createLesson(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error creating lesson:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateLesson(req, res) {
        try {
            const resData = await lessonService.updateLesson(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error updating lesson:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteLesson(req, res) {
        try {
            const resData = await lessonService.deleteLesson(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error deleting lesson:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const lessonController = new LessonController();
export default lessonController;
