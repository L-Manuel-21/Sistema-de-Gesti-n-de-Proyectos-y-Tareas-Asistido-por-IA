import express from "express";
import {
  crearReporteProyecto,
  obtenerReportesProyecto,
  obtenerReportesPorTrabajador,
  obtenerReportePorId,
} from "../controllers/reporteProyecto.controller.js";

const router = express.Router();

/* =========================
   Crear reporte de proyecto
========================= */
router.post("/", crearReporteProyecto);

/* =========================
   Obtener todos los reportes
========================= */
router.get("/", obtenerReportesProyecto);

/* ==================================
   Obtener reportes por trabajador
================================== */
router.get("/trabajador/:usuarioId", obtenerReportesPorTrabajador);

/* =========================
   Obtener reporte por ID
========================= */
router.get("/:id", obtenerReportePorId);

export default router;
