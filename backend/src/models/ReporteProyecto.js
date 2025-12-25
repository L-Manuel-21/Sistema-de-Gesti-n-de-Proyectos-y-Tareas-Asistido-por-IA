// src/models/ReporteProyecto.js
import mongoose from "mongoose";

const reporteProyectoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Trabajador", required: true },
  fecha: { type: Date, default: Date.now },
  proyectos: [
    {
      nombreProyecto: { type: String, required: true },
      descripcion: { type: String, default: "Descripción del proyecto" },
      porcentajeInicio: { type: Number, default: 0 },
      porcentajeFinal: { type: Number, default: 0 },
      tiempo: { type: String, default: "0m" },
    }
  ],
  totalHoras: { type: String, default: "0m" },
});

export default mongoose.model("ReporteProyecto", reporteProyectoSchema);
