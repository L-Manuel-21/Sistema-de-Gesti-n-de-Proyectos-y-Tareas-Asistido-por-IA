import express from "express";
import {
  crearTarea,
  obtenerTareas,
  obtenerTareasPorPracticante,
  actualizarTarea,
  eliminarTarea,
  unirseATarea,
  removerColaborador,
  obtenerPracticantesPorTrabajador // ✅ nueva función
} from "../controllers/tareaController.js";

const router = express.Router();

// ===================== RUTAS DE TAREAS =====================

// Crear tarea
router.post("/crear", crearTarea);

// Obtener todas las tareas
router.get("/", obtenerTareas);

// Obtener tareas por practicante (principal o colaborador)
router.get("/practicante/:idPracticante", obtenerTareasPorPracticante);

// Actualizar tarea
router.put("/:id", actualizarTarea);

// Eliminar tarea
router.delete("/:id", eliminarTarea);

// 👉 Un practicante se une a una tarea (colaborador)
router.post("/unirse/:id", unirseATarea);

// 👉 Remover colaborador de una tarea
router.post("/remover-colaborador/:id", removerColaborador);

// ===================== NUEVA RUTA =====================
// Obtener practicantes vinculados a un trabajador específico
router.get("/listar-practicantes/:trabajadorId", obtenerPracticantesPorTrabajador);

export default router;
