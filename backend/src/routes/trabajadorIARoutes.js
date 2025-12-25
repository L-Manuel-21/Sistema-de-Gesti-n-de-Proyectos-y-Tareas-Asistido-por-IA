// src/routes/trabajadorIARoutes.js
import { Router } from "express";
import { askTrabajadorIA } from "../controllers/trabajadorIAController.js";

const router = Router();

// IA general
router.post("/ask", askTrabajadorIA);

export default router;
