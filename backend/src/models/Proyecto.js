import mongoose from "mongoose";

const proyectoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },
  objetivo: { type: String, required: true },
  tipoProyecto: { type: String, enum: ["Nuevo", "Rediseño", "Mantenimiento"], required: true },
  estado: { type: String, enum: ["En desarrollo", "En prueba", "Finalizado", "Suspendido"], default: "En desarrollo" },
  porcentaje: { type: Number, default: 0, min: 0, max: 100 }, // ← porcentaje editable por trabajador
  fechaInicio: { type: Date, required: true },
  fechaEntrega: { type: Date, required: true },
  enlaceFigma: { type: String },
  trabajadoresAsignados: [{ type: mongoose.Schema.Types.ObjectId, ref: "Trabajador" }]
}, { timestamps: true });

// Hook opcional para actualizar estado automáticamente según porcentaje
proyectoSchema.pre("save", function(next) {
  if (this.porcentaje === 0) this.estado = "En desarrollo";
  else if (this.porcentaje > 0 && this.porcentaje < 100) this.estado = "En prueba";
  else if (this.porcentaje === 100) this.estado = "Finalizado";
  next();
});

export default mongoose.model("Proyecto", proyectoSchema);
