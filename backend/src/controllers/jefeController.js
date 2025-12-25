import bcrypt from "bcryptjs";
import Jefe from "../models/Jefe.js";
import Trabajador from "../models/Trabajador.js";
import Practicante from "../models/Practicante.js";
import mongoose from "mongoose";

// =======================================================
// 📌 OBTENER TODOS LOS TRABAJADORES
// =======================================================
export const obtenerTrabajadores = async (req, res) => {
  try {
    const trabajadores = await Trabajador.find();
    res.json(trabajadores);
  } catch (error) {
    console.error("❌ Error obtener trabajadores:", error);
    res.status(500).json({ msg: "Error al cargar trabajadores" });
  }
};

// =======================================================
// 📌 CREAR TRABAJADOR
// =======================================================
export const crearTrabajador = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, rolTrabajo } = req.body;

    if (!["backend", "frontend"].includes(rolTrabajo)) {
      return res.status(400).json({ msg: "rolTrabajo inválido" });
    }

    const existe = await Trabajador.findOne({ email });
    if (existe) return res.status(400).json({ msg: "Correo ya registrado" });

    const hash = await bcrypt.hash(password, 10);

    const trabajador = new Trabajador({
      nombre,
      apellido,
      email,
      password: hash,
      telefono,
      rol: "trabajador",
      rolTrabajo,
    });

    await trabajador.save();
    res.json({ msg: "Trabajador creado correctamente" });
  } catch (error) {
    console.error("❌ Error crear trabajador:", error);
    res.status(500).json({ msg: error.message });
  }
};

// =======================================================
// 📌 CREAR PRACTICANTE
// =======================================================
// =======================================================
// 📌 CREAR PRACTICANTE
// =======================================================
export const crearPracticante = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, fortalezas, trabajadorVinculado } = req.body;

    // Verificar si el email ya existe
    const existe = await Practicante.findOne({ email });
    if (existe) return res.status(400).json({ msg: "Correo ya registrado" });

    const hash = await bcrypt.hash(password, 10);

    // Si no se envían fortalezas desde frontend, asignar un set predeterminado
    const fortalezasDefault = [
      "Investigación",
      "Diseño",
      "JavaScript",
      "HTML/CSS",
      "React",
      "Node.js / Backend",
      "Comunicación",
      "Trabajo en equipo",
      "Resolución de problemas"
    ];

    const practicante = new Practicante({
      nombre,
      apellido,
      email,
      password: hash,
      telefono,
      fortalezas: Array.isArray(fortalezas) && fortalezas.length > 0 ? fortalezas : fortalezasDefault,
      trabajadorVinculado: trabajadorVinculado ? new mongoose.Types.ObjectId(trabajadorVinculado) : null,
      rol: "practicante",
    });

    await practicante.save();
    res.json({ msg: "Practicante creado correctamente", practicante });
  } catch (error) {
    console.error("❌ Error crear practicante:", error);
    res.status(500).json({ msg: error.message });
  }
};


// =======================================================
// 📌 CREAR JEFE
// =======================================================
export const crearJefe = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono } = req.body;

    const existe = await Jefe.findOne({ email });
    if (existe) return res.status(400).json({ msg: "Correo ya registrado" });

    const hash = await bcrypt.hash(password, 10);

    const jefe = new Jefe({ nombre, apellido, email, password: hash, telefono, rol: "jefe" });
    await jefe.save();

    res.json({ msg: "Jefe creado correctamente" });
  } catch (error) {
    console.error("❌ Error crear jefe:", error);
    res.status(500).json({ msg: error.message });
  }
};

// =======================================================
// 📌 LISTAR TODOS LOS TRABAJADORES
// =======================================================
export const listarTrabajadores = async (req, res) => {
  try {
    const trabajadores = await Trabajador.find();
    res.json(trabajadores);
  } catch (error) {
    console.error("❌ Error listar trabajadores:", error);
    res.status(500).json({ msg: "Error al listar trabajadores" });
  }
};

// =======================================================
// 📌 LISTAR TODOS LOS PRACTICANTES
// =======================================================
export const listarPracticantes = async (req, res) => {
  try {
    const practicantes = await Practicante.find()
      .populate("trabajadorVinculado", "nombre apellido");
    res.json(practicantes);
  } catch (error) {
    console.error("❌ Error listar practicantes:", error);
    res.status(500).json({ msg: "Error al listar practicantes" });
  }
};

// =======================================================
// 📌 ACTUALIZAR TRABAJADOR
// =======================================================
export const actualizarTrabajador = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    await Trabajador.findByIdAndUpdate(id, data);
    res.json({ msg: "Trabajador actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error actualizar trabajador:", error);
    res.status(500).json({ msg: error.message });
  }
};

// =======================================================
// 📌 ACTUALIZAR PRACTICANTE
// =======================================================
export const actualizarPracticante = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    await Practicante.findByIdAndUpdate(id, data);
    res.json({ msg: "Practicante actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error actualizar practicante:", error);
    res.status(500).json({ msg: error.message });
  }
};

// =======================================================
// 📌 ELIMINAR USUARIO (TRABAJADOR O PRACTICANTE)
// =======================================================
export const eliminarUsuario = async (req, res) => {
  const { tipo, id } = req.params;

  try {
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ msg: "ID inválido" });
    }

    if (tipo === "trabajador") {
      const eliminado = await Trabajador.findByIdAndDelete(id);
      if (!eliminado) return res.status(404).json({ msg: "Trabajador no encontrado" });
    } else if (tipo === "practicante") {
      const eliminado = await Practicante.findByIdAndDelete(id);
      if (!eliminado) return res.status(404).json({ msg: "Practicante no encontrado" });
    } else {
      return res.status(400).json({ msg: "Tipo de usuario inválido" });
    }

    res.json({ msg: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error eliminar usuario:", error);
    res.status(500).json({ msg: "Error al eliminar usuario" });
  }
};