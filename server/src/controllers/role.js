import roleService from "../services/role.js";

class RoleController {
    async getRoles(req, res) {    
        try {
            const resData = await roleService.getRoles();
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error fetching roles:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async createRole(req, res) {
        try {
            const resData = await roleService.createRole(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error creating role:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async updateRole(req, res) {
        try {
            const resData = await roleService.updateRole(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error updating role:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    async deleteRole(req, res) {
        try {
            const resData = await roleService.deleteRole(req);
            res.status(resData.status).json(resData);
        } catch (error) {
            console.error("Error deleting role:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}

const roleController = new RoleController();

export default roleController;