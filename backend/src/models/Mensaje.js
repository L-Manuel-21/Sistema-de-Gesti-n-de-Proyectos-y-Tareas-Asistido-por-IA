import mongoose from "mongoose";

const mensajeSchema = new mongoose.Schema(
  {
    remitente: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "tipoRemitente",
      required: true,
    },
    tipoRemitente: {
      type: String,
      enum: ["Trabajador", "Practicante"],
      required: true,
    },
    destinatario: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "tipoDestinatario",
      required: true,
    },
    tipoDestinatario: {
      type: String,
      enum: ["Trabajador", "Practicante"],
      required: true,
    },
    contenido: { type: String, required: true },
    leido: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }, // necesario para TTL
  },
  { timestamps: true }
);

// TTL: eliminar mensajes automáticamente después de 30 días (30 * 24 * 60 * 60 segundos)
mensajeSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export default mongoose.model("Mensaje", mensajeSchema);
