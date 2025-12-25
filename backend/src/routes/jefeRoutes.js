import express from "express";
import { 
  crearTrabajador, 
  crearPracticante, 
  obtenerTrabajadores,
  listarTrabajadores,
  listarPracticantes,
  actualizarTrabajador,
  actualizarPracticante,
  eliminarUsuario
} from "../controllers/jefeController.js";

const router = express.Router();

// =======================================================
// 📌 Crear trabajador/practicante (sin autenticación por ahora)
// =======================================================
router.post("/crear-trabajador", crearTrabajador);
router.post("/crear-practicante", crearPracticante);

// =======================================================
// 📌 Obtener trabajadores (para selects u otros usos)
// =======================================================
router.get("/trabajadores", obtenerTrabajadores);
router.get("/listar-trabajadores", listarTrabajadores);

// =======================================================
// 📌 Listar practicantes (sin autenticación por ahora)
// =======================================================
router.get("/listar-practicantes", listarPracticantes);

// =======================================================
// 📌 Actualizar trabajador/practicante
// =======================================================
router.put("/usuario/trabajador/:id", actualizarTrabajador);
router.put("/usuario/practicante/:id", actualizarPracticante);
router.delete("/usuario/:tipo/:id", eliminarUsuario);


export default router;
