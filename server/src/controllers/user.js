import userService from "../services/user.js";

class UserController {
    async getAdmins(req, res) {
        try {
            const resultData = await userService.getAdmins();
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error fetching admins:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async getTeachers(req, res) {
        try {
            const resultData = await userService.getTeachers(); 
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error fetching teachers:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createAdmin(req, res) {
        try {
            const resultData = await userService.createAdmin(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error creating admin:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createTeacher(req, res) {
        try {
            const resultData = await userService.createTeacher(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {   
            console.error("Error creating teacher:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateAdmin(req, res) {
        try {
            const resultData = await userService.updateAdmin(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error updating admin:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateTeacher(req, res) {
        try {
            const resultData = await userService.updateTeacher(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error updating teacher:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteUser(req, res) {
        try {
            const resultData = await userService.deleteUser(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error deleting user:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const userController = new UserController();
export default userController;