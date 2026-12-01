import express from "express";
import roleController from "../controllers/role.js";

const router = express.Router();

router
    .get("/", roleController.getRoles)
    .post("/", roleController.createRole)
    .put("/:id", roleController.updateRole)
    .delete("/:id", roleController.deleteRole)

export default router;