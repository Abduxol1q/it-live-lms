import pool from "../config/db.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

class AuthService {
    async login(req) {
        const { phone, password } = req.body;

        let user = await pool.query("SELECT users.*, roles.name as role FROM users JOIN roles ON users.role_id = roles.id WHERE phone = $1", [phone]);
        user = user.rows[0] || null;
        if (!user) {
            return { status: 404, message: "User not found" };
        }

        const isMatch = await argon2.verify(user.password, password);
        if (!isMatch) {
            return { status: 401, message: "Invalid credentials" };
        }

        return { 
            status: 200, 
            message: "Login successful",
            role: user.role,
            accessToken: jwt.sign({ id: user.id, phone: user.phone, role: user.role }, process.env.JWT_SECRET,{ expiresIn: "1h" }),
            refreshToken: jwt.sign(
                { 
                  id: user.id, phone: user.phone, role: user.role },
                  process.env.JWT_SECRET,
                { expiresIn: "1d" }
            )
        };
    }

}

const authService = new AuthService();
export default authService;