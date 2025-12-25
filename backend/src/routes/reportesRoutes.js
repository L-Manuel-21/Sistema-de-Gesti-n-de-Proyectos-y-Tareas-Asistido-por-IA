import express from "express";
import { crearReporte, obtenerReportes } from "../controllers/reportesController.js";

const router = express.Router();

// Crear reporte
router.post("/", crearReporte);

// Obtener reportes de un practicante
router.get("/practicante/:practicanteId", obtenerReportes);

export default router;
