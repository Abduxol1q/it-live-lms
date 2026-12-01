import courseService from "../services/course.js";

class CourseController {
    async getCourses(req, res) {
        try {
            const resData = await courseService.getCourses(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching courses:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async getCourseById(req, res) {
        try {
            const resData = await courseService.getCourseById(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching course:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createCourse(req, res) {
        try {
            const resData = await courseService.createCourse(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error creating course:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateCourse(req, res) {
        try {
            const resData = await courseService.updateCourse(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error updating course:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteCourse(req, res) {
        try {
            const resData = await courseService.deleteCourse(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error deleting course:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const courseController = new CourseController();
export default courseController;
