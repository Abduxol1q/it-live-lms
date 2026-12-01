import authService from "../services/auth.js";

class AuthController {
  async login(req, res, next) {
        try {
            const resultData = await authService.login(req);
            res.status(resultData.status).json(resultData);
        } catch (error) {
            console.error("Error during login:", error);
            res.status(500).json({ message: "Internal server error" });
        }  
    } 
}

const authController = new AuthController();
export default authController;