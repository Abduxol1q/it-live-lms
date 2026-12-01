import pool from "../config/db.js";
import argon2 from "argon2";

class UserService {
    async getAdmins() {
        try {
            let admins = await pool.query("SELECT * FROM users WHERE role_id = (SELECT id FROM roles WHERE name = 'admin')");
            
            admins = admins.rows.map(admin => {
                const { password, ...adminWithoutPassword } = admin;
                return adminWithoutPassword;
            });

            return {
                status: 200,
                data: admins,
                message: "Admins fetched successfully"
            }
        } catch (error) {
            console.error("Error fetching admins:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async getTeachers() {
        try {
            let teachers = await pool.query("SELECT * FROM users WHERE role_id = (SELECT id FROM roles WHERE name = 'teacher')");

            teachers = teachers.rows.map(teacher => {
                const { password, ...teacherWithoutPassword } = teacher;
                return teacherWithoutPassword;
            });

            return {
                status: 200,
                data: teachers,
                message: "Teachers fetched successfully"
            }
        } catch (error) {
            console.error("Error fetching teachers:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async createAdmin(req) {
        try {
            const { fullname, phone, password } = req.body;

            const existingUser = await pool.query("SELECT * FROM users WHERE phone = $1", [phone]);
            if (existingUser.rows.length > 0) {
                return { status: 400, message: "User with this phone number already exists" };
            }

            const hashedPassword = await argon2.hash(password);

            const result = await pool.query(
                "INSERT INTO users (fullname, phone, password, role_id) VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = 'admin')) RETURNING *",
                [fullname, phone, hashedPassword]
            );

            const { password: _, ...adminWithoutPassword } = result.rows[0];

            return {
                status: 201,
                data: adminWithoutPassword,
                message: "Admin created successfully"
            };
        } catch (error) {
            console.error("Error creating admin:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async createTeacher(req) {
        try {
            const { 
                fullname,phone,password,experience,job,
                portfolio,info,github,instagram,facebook,
                telegram,linkedin  
            } = req.body;

            const existingUser = await pool.query("SELECT * FROM users WHERE phone = $1", [phone]);
            if (existingUser.rows.length > 0) {
                return { status: 400, message: "User with this phone number already exists" };
            }

            const roleTeacher = await pool.query("SELECT id FROM roles WHERE name = 'teacher'");
            if (roleTeacher.rows.length === 0) {
                return { status: 404, message: "Teacher role not found" };
            }

            const hashedPassword = await argon2.hash(password);
            const result = await pool.query(
                `INSERT INTO users (
                    fullname, phone, password, role_id, experience, 
                    job, portfolio, info, github, instagram, 
                    facebook, telegram, linkedin) 
                    VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = 'teacher'), 
                    $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
                [
                    fullname, phone, hashedPassword, 
                    experience ?? null,
                    job ?? null,
                    portfolio ?? null,
                    info ?? null,
                    github ?? null,
                    instagram ?? null,
                    facebook ?? null,
                    telegram ?? null,
                    linkedin ?? null
                ]
            );
            return {
                status: 201,
                // data: result.rows[0],
                message: "Teacher created successfully"
            };
        } catch (error) {
            console.error("Error creating teacher:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async updateAdmin(req) {
        try {
            const { id } = req.params;
            const { fullname, phone, password, email, photo, status } = req.body;

            const existingAdmin = await pool.query(
                "SELECT * FROM users WHERE id = $1 AND role_id = (SELECT id FROM roles WHERE name = 'admin')",
                [id]
            );
            if (!existingAdmin.rows.length) {
                return { status: 404, message: "Admin not found" };
            }

            if (phone) {
                const phoneTaken = await pool.query("SELECT id FROM users WHERE phone = $1 AND id <> $2", [phone, id]);
                if (phoneTaken.rows.length) {
                    return { status: 400, message: "User with this phone number already exists" };
                }
            }

            // Re-hash only if a new password was sent
            const hashedPassword = password ? await argon2.hash(password) : null;

            // COALESCE keeps the old value when a field is not sent (partial update)
            const result = await pool.query(
                `UPDATE users SET
                    fullname = COALESCE($1, fullname),
                    phone = COALESCE($2, phone),
                    password = COALESCE($3, password),
                    email = COALESCE($4, email),
                    photo = COALESCE($5, photo),
                    status = COALESCE($6, status),
                    updated_at = NOW()
                WHERE id = $7 RETURNING *`,
                [fullname ?? null, phone ?? null, hashedPassword, email ?? null, photo ?? null, status ?? null, id]
            );

            const { password: _, ...adminWithoutPassword } = result.rows[0];

            return {
                status: 200,
                data: adminWithoutPassword,
                message: "Admin updated successfully"
            };
        } catch (error) {
            console.error("Error updating admin:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async updateTeacher(req) {
        try {
            const { id } = req.params;
            const {
                fullname, phone, password, email, photo, status,
                experience, job, portfolio, website, info,
                github, instagram, facebook, telegram, linkedin
            } = req.body;

            const existingTeacher = await pool.query(
                "SELECT * FROM users WHERE id = $1 AND role_id = (SELECT id FROM roles WHERE name = 'teacher')",
                [id]
            );
            if (!existingTeacher.rows.length) {
                return { status: 404, message: "Teacher not found" };
            }

            if (phone) {
                const phoneTaken = await pool.query("SELECT id FROM users WHERE phone = $1 AND id <> $2", [phone, id]);
                if (phoneTaken.rows.length) {
                    return { status: 400, message: "User with this phone number already exists" };
                }
            }

            const hashedPassword = password ? await argon2.hash(password) : null;

            const result = await pool.query(
                `UPDATE users SET
                    fullname = COALESCE($1, fullname),
                    phone = COALESCE($2, phone),
                    password = COALESCE($3, password),
                    email = COALESCE($4, email),
                    photo = COALESCE($5, photo),
                    status = COALESCE($6, status),
                    experience = COALESCE($7, experience),
                    job = COALESCE($8, job),
                    portfolio = COALESCE($9, portfolio),
                    website = COALESCE($10, website),
                    info = COALESCE($11, info),
                    github = COALESCE($12, github),
                    instagram = COALESCE($13, instagram),
                    facebook = COALESCE($14, facebook),
                    telegram = COALESCE($15, telegram),
                    linkedin = COALESCE($16, linkedin),
                    updated_at = NOW()
                WHERE id = $17 RETURNING *`,
                [
                    fullname ?? null, phone ?? null, hashedPassword, email ?? null, photo ?? null, status ?? null,
                    experience ?? null, job ?? null, portfolio ?? null, website ?? null, info ?? null,
                    github ?? null, instagram ?? null, facebook ?? null, telegram ?? null, linkedin ?? null,
                    id
                ]
            );

            const { password: _, ...teacherWithoutPassword } = result.rows[0];

            return {
                status: 200,
                data: teacherWithoutPassword,
                message: "Teacher updated successfully"
            };
        } catch (error) {
            console.error("Error updating teacher:", error);
            return { status: 500, message: "Internal server error" };
        }
    }

    async deleteUser(req) {
        try {
            const { id } = req.params;

            const existingUser = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
            if(!existingUser.rows.length) {
                return { status: 404, message: "User not found" };
            }

            const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING *", [id]);

            if (result.rows.length === 0) {
                return { status: 404, message: "User not found" };
            }

            const { password: _, ...userWithoutPassword } = result.rows[0];

            return {
                status: 200,
                data: userWithoutPassword,
                message: "User deleted successfully"
            };
        } catch (error) {
            console.error("Error deleting user:", error);
            return { status: 500, message: "Internal server error" };
        }
    }
}

const userService = new UserService();
export default userService;