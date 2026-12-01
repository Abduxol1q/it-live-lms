import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import roleRoutes from "./role.js";
import userRoutes from "./user.js";
import authRoutes from "./auth.js";
import categoryRoutes from "./category.js";
import courseRoutes from "./course.js";
import sectionRoutes from "./section.js";
import lessonRoutes from "./lesson.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

app.use("/api/v1/roles", roleRoutes);
app.use("/api/v1", userRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/sections", sectionRoutes);
app.use("/api/v1/lessons", lessonRoutes);

export default app;