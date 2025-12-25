import mongoose from "mongoose";

const practicanteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  telefono: { type: String, required: true },

  fortalezas: {
    type: [String],
    default: [],
    required: true,
  },

  trabajadorVinculado: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Trabajador",
    required: true
  },

  rol: { type: String, default: "practicante" }
}, { timestamps: true });

export default mongoose.model("Practicante", practicanteSchema);
