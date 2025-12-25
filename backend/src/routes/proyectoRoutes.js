import express from "express";
import { 
  crearProyecto, 
  obtenerProyectos,
  eliminarProyecto,
  actualizarProyecto,
  obtenerProyectosPorTrabajador,
  actualizarPorcentajeProyecto  // ← nuevo
} from "../controllers/proyectoController.js";

const router = express.Router();

// Rutas para Jefe
router.post("/crear-proyecto", crearProyecto);
router.get("/proyectos", obtenerProyectos);
router.delete("/proyecto/:id", eliminarProyecto);
router.put("/proyecto/:id", actualizarProyecto);

// Rutas para Trabajador
router.get("/proyectos/trabajador/:idTrabajador", obtenerProyectosPorTrabajador);
router.put("/proyecto/:id/porcentaje", actualizarPorcentajeProyecto); // ← trabajador actualiza porcentaje

export default router;
