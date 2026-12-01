import express from "express";
import userController from "../controllers/user.js"; 

const router = express.Router();

router
    .get("/admins", userController.getAdmins)
    .get("/teachers", userController.getTeachers)
    .post("/admins", userController.createAdmin)
    .post("/teachers", userController.createTeacher)
    .put("/admins/:id", userController.updateAdmin)
    .put("/teachers/:id", userController.updateTeacher)
    .delete("/users/:id", userController.deleteUser)

export default router;