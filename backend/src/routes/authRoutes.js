import express from "express";
import { login } from "../controllers/authController.js";

const router = express.Router();

// Ya NO usamos register, así que lo eliminamos
router.post("/login", login);

export default router;
