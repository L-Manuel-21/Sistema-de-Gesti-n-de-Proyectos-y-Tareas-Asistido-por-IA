import mongoose from "mongoose";

const trabajadorSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  telefono: { type: String, required: true },

  // Diferencia al tipo de usuario
  rol: { type: String, default: "trabajador" },

  // Tipo de trabajo
  rolTrabajo: { type: String, enum: ["backend", "frontend"], required: true }
}, { timestamps: true });

export default mongoose.model("Trabajador", trabajadorSchema);
