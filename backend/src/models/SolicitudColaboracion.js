// models/SolicitudColaboracion.js
import mongoose from "mongoose";

const SolicitudColaboracionSchema = new mongoose.Schema(
  {
    tarea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tarea",
      required: true,
      index: true
    },

    practicanteSolicitante: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Practicante",
      required: true,
      index: true
    },

    // trabajador que debe aprobar (propietario/creador de la tarea)
    trabajadorDestino: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trabajador",
      required: true,
      index: true
    },

    // estado de la solicitud
    estado: {
      type: String,
      enum: ["pendiente", "aceptado", "rechazado"],
      default: "pendiente"
    },

    // mensaje opcional enviado por el practicante al solicitar
    mensaje: {
      type: String,
      default: ""
    },

    // flag para saber si el trabajador ya vio la notificación
    leído: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Índice compuesto para búsquedas rápidas (por trabajador y estado)
SolicitudColaboracionSchema.index({ trabajadorDestino: 1, estado: 1 });

export default mongoose.model("SolicitudColaboracion", SolicitudColaboracionSchema);
