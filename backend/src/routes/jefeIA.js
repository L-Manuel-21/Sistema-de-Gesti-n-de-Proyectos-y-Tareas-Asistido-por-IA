// src/routes/jefeIA.js
import { Router } from "express";
import { askJefeIA } from "../controllers/JefeIAController.js"; // Import correcto desde controllers

const router = Router();

// Ruta principal de la IA del jefe
router.post("/ask", askJefeIA);

export default router;
