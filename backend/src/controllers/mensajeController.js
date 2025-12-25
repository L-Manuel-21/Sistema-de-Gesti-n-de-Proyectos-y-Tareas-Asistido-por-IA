// src/controllers/mensajeController.js
import mongoose from "mongoose";
import Mensaje from "../models/Mensaje.js";

/**
 * Obtener mensajes históricos de un usuario (últimos 30 días)
 */
export const getMensajes = async (req, res) => {
  const { usuarioId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
    return res.status(400).json({ msg: "ID de usuario inválido" });
  }

  try {
    const fechaLimite = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const mensajes = await Mensaje.find({
      $or: [{ remitente: usuarioId }, { destinatario: usuarioId }],
      createdAt: { $gte: fechaLimite },
    }).sort({ createdAt: 1 });

    res.json(mensajes);
  } catch (err) {
    console.error("❌ Error obteniendo mensajes:", err);
    res.status(500).json({ msg: "Error al obtener mensajes" });
  }
};

/**
 * Eliminar un mensaje por ID (REST)
 * También sirve como endpoint de respaldo si no usas Socket.IO
 */
export const eliminarMensaje = async (req, res) => {
  const { mensajeId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(mensajeId)) {
    return res.status(400).json({ msg: "ID de mensaje inválido" });
  }

  try {
    const mensaje = await Mensaje.findByIdAndDelete(mensajeId);
    if (!mensaje) return res.status(404).json({ msg: "Mensaje no encontrado" });

    // ✅ Emitir evento a Socket.IO si está disponible
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.to(mensaje.remitente.toString()).emit("mensajeEliminado", mensajeId);
      io.to(mensaje.destinatario.toString()).emit("mensajeEliminado", mensajeId);
    }

    res.json({ msg: "Mensaje eliminado" });
  } catch (err) {
    console.error("❌ Error eliminando mensaje:", err);
    res.status(500).json({ msg: "Error al eliminar mensaje" });
  }
};
