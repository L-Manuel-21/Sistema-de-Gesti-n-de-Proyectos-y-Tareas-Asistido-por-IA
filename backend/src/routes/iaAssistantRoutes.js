// src/routes/iaAssistantRoutes.js
import express from "express";
import { askEnterpriseIA } from "../controllers/iaAssistantController.js";

const router = express.Router();

// El body debe incluir: { prompt, usuarioId }
router.post("/ask", askEnterpriseIA);

export default router;
