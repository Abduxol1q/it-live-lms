import sectionService from "../services/section.js";

class SectionController {
    async getSections(req, res) {
        try {
            const resData = await sectionService.getSections(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching sections:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async getSectionById(req, res) {
        try {
            const resData = await sectionService.getSectionById(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching section:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createSection(req, res) {
        try {
            const resData = await sectionService.createSection(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error creating section:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateSection(req, res) {
        try {
            const resData = await sectionService.updateSection(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error updating section:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteSection(req, res) {
        try {
            const resData = await sectionService.deleteSection(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error deleting section:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const sectionController = new SectionController();
export default sectionController;
