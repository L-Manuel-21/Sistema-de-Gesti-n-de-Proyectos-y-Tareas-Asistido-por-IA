import mongoose from "mongoose";

const reporteTareaSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Practicante", required: true },
  fecha: { type: Date, default: Date.now },
  tareas: [
    {
      nombreTarea: { type: String, required: true },
      descripcion: { type: String, default: "Descripcion" },
      porcentajeInicio: { type: Number, default: 0 },
      porcentajeFinal: { type: Number, default: 0 },
      tiempo: { type: String, default: "0m" },
      creador: { type: String, default: "Desconocido" },
    }
  ],
  totalHoras: { type: String, default: "0m" },
  coordinadores: { type: String, default: "Desconocido" },
});

export default mongoose.model("ReporteTarea", reporteTareaSchema);
