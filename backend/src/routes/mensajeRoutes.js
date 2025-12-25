import express from "express";
import { getMensajes, eliminarMensaje } from "../controllers/mensajeController.js";

const router = express.Router();

// Obtener mensajes de un usuario
router.get("/:usuarioId", getMensajes);

// Eliminar un mensaje
router.delete("/:mensajeId", eliminarMensaje);

export default router;
