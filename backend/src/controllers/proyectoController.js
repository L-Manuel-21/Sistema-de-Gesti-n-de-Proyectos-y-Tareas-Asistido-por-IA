import mongoose from "mongoose";
import Proyecto from "../models/Proyecto.js";
import Trabajador from "../models/Trabajador.js";

// Crear proyecto (solo jefe)
export const crearProyecto = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      objetivo,
      tipoProyecto,
      estado,
      fechaInicio,
      fechaEntrega,
      enlaceFigma,
      trabajadoresAsignados
    } = req.body;

    const proyecto = new Proyecto({
      nombre,
      descripcion,
      objetivo,
      tipoProyecto,
      estado,
      fechaInicio,
      fechaEntrega,
      enlaceFigma,
      trabajadoresAsignados
    });

    await proyecto.save();
    res.json({ msg: "Proyecto creado correctamente" });
  } catch (e) {
    console.error("❌ Error crear proyecto:", e);
    res.status(500).json({ msg: e.message });
  }
};

// Obtener todos los proyectos (jefe)
export const obtenerProyectos = async (req, res) => {
  try {
    const proyectos = await Proyecto.find()
      .populate("trabajadoresAsignados", "nombre apellido email");
    res.json(proyectos);
  } catch (e) {
    console.error("❌ Error obtener proyectos:", e);
    res.status(500).json({ msg: "Error al cargar proyectos" });
  }
};

// Eliminar proyecto (jefe)
export const eliminarProyecto = async (req, res) => {
  try {
    const { id } = req.params;
    await Proyecto.findByIdAndDelete(id);
    res.json({ msg: "Proyecto eliminado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error al eliminar proyecto" });
  }
};

// Actualizar proyecto (jefe)
export const actualizarProyecto = async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const proyectoActualizado = await Proyecto.findByIdAndUpdate(id, datos, { new: true });
    res.json(proyectoActualizado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error al actualizar proyecto" });
  }
};

// Actualizar porcentaje de proyecto (trabajador)
export const actualizarPorcentajeProyecto = async (req, res) => {
  try {
    const { id } = req.params;
    const { porcentaje } = req.body;

    if (porcentaje < 0 || porcentaje > 100) {
      return res.status(400).json({ msg: "El porcentaje debe estar entre 0 y 100" });
    }

    const proyecto = await Proyecto.findById(id);
    if (!proyecto) return res.status(404).json({ msg: "Proyecto no encontrado" });

    proyecto.porcentaje = porcentaje;

    // Actualizar estado automáticamente según porcentaje
    if (porcentaje === 0) proyecto.estado = "En desarrollo";
    else if (porcentaje > 0 && porcentaje < 100) proyecto.estado = "En prueba";
    else if (porcentaje === 100) proyecto.estado = "Finalizado";

    await proyecto.save();
    res.json(proyecto);
  } catch (err) {
    console.error("❌ Error actualizar porcentaje:", err);
    res.status(500).json({ msg: "No se pudo actualizar el porcentaje" });
  }
};

// Obtener proyectos asignados a un trabajador
export const obtenerProyectosPorTrabajador = async (req, res) => {
  const { idTrabajador } = req.params;

  // Validaciones
  if (!idTrabajador) {
    return res.status(400).json({ msg: "ID del trabajador es requerido" });
  }
  if (!mongoose.Types.ObjectId.isValid(idTrabajador)) {
    return res.status(400).json({ msg: "ID del trabajador inválido" });
  }

  try {
    const proyectos = await Proyecto.find({ trabajadoresAsignados: idTrabajador })
      .populate("trabajadoresAsignados", "nombre apellido email");
    res.json(proyectos);
  } catch (err) {
    console.error("❌ Error al obtener proyectos del trabajador:", err);
    res.status(500).json({ msg: "No se pudieron cargar los proyectos." });
  }
};
