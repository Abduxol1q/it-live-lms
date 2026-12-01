import pool from "../config/db.js";

class RoleService {
    async getRoles() {
        try {
            const result = await pool.query("SELECT * FROM roles");
                
            return {
                status: 200,
                message: "Roles fetched successfully",
                data: result.rows,
            }    
        } catch (error) {
            console.error("Error fetching roles:", error);
            throw error;
        }
    }

    async createRole(req) {
        try {
            let { name } = req.body;

            name = name.trim().toLowerCase(); // Trim whitespace from name

            const ifRoleExists = await pool.query(
                "SELECT * FROM roles WHERE name = $1",
                [name]
            );

            if (ifRoleExists.rows.length > 0) {
                return {
                    status: 400,
                    message: "Role already exists",
                };
            }

            const result = await pool.query(
                "INSERT INTO roles (name) VALUES ($1) RETURNING *",
                [name]
            );

            return {
                status: 201,
                message: "Role created successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error creating role:", error);
            throw error;
        }
    }

    async updateRole(req) {
        try {
            let { id } = req.params;
            let { name, status = "active" } = req.body;

            console.log("Updating role with ID:", id, "and new name:", name);

            id = parseInt(id, 10); // Ensure id is an integer
            name = name.trim().toLowerCase(); // Trim whitespace from name

            const roleExists = await pool.query(
                "SELECT * FROM roles WHERE id = $1",
                [id]
            );

            if (roleExists.rows.length === 0) {
                return {
                    status: 404,
                    message: "Role not found",
                };
            }

            const ifRoleNameExists = await pool.query(
                "SELECT * FROM roles WHERE name = $1 AND id <> $2",
                [name, id]
            );

            if (ifRoleNameExists.rows.length) {
                return {
                    status: 400,
                    message: "Role with the same name already exists",
                };
            }
            req.user = {
                role: "student" // Simulating a user role for demonstration purposes
            }
            if(req.user.role !== "admin" && status !== "active") {
                return {
                    status: 403,
                    message: "You are not allowed to update this role's status",
                };
            }

            const result = await pool.query(
                "UPDATE roles SET name = $1, status = $3, updated_at = NOW() WHERE id = $2 RETURNING *",
                [name, id, status]
            );

            return {
                status: 200,
                message: "Role updated successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error updating role:", error);
            throw error;
        }
    }

    async deleteRole(req) {
        try {
            const { id } = req.params;
            const ifRoleExists = await pool.query(
                "SELECT * FROM roles WHERE id = $1",
                [id]
            );

            if (ifRoleExists.rows.length === 0) {
                return {
                    status: 404,
                    message: "Role not found",
                };
            }

            const result = await pool.query(
                "DELETE FROM roles WHERE id = $1 RETURNING *",
                [id]
            );

            return {
                status: 200,
                message: "Role deleted successfully",
                data: result.rows[0],
            };
        } catch (error) {
            console.error("Error deleting role:", error);
            throw error;
        }
    }

}

const roleService = new RoleService();
export default roleService;
