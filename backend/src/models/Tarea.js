import mongoose from "mongoose";

const tareaSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },

  prioridad: { 
    type: String, 
    enum: ["Baja", "Media", "Alta"], 
    default: "Media" 
  },

  fechaAsignacion: { type: Date, default: Date.now },
  fechaFinalizacion: { type: Date },

  archivos: [{ type: String }],
  enlace: { type: String },

  // ✔ PRACTICANTE PRINCIPAL (asignado por el trabajador)
  practicanteAsignado: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Practicante", 
    required: true 
  },

  // ✔ COLABORADORES (por ahora no usados, pero listos)
  colaboradores: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Practicante" }
  ],

  // ✔ trabajador que creó la tarea
  creadoPor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Trabajador", 
    required: true 
  },

  estado: { 
    type: String, 
    enum: ["Pendiente", "En progreso", "Finalizada"], 
    default: "Pendiente" 
  },

  porcentaje: { 
    type: Number, 
    default: 0, 
    min: 0, 
    max: 100 
  }

}, { timestamps: true });

tareaSchema.pre("save", function(next) {
  if (this.porcentaje === 0) this.estado = "Pendiente";
  else if (this.porcentaje > 0 && this.porcentaje < 100) this.estado = "En progreso";
  else if (this.porcentaje === 100) this.estado = "Finalizada";
  next();
});

export default mongoose.model("Tarea", tareaSchema);
