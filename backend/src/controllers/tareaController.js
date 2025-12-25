import Tarea from "../models/Tarea.js";
import Practicante from "../models/Practicante.js";

// ====================== CONTROLADORES DE TAREAS ======================

// Crear tarea (asignando practicante principal)
export const crearTarea = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      prioridad,
      fechaAsignacion,
      fechaFinalizacion,
      archivos,
      enlace,
      practicanteAsignado,
      creadoPor,
      porcentaje = 0
    } = req.body;

    // Validar practicante principal
    const practicante = await Practicante.findById(practicanteAsignado);
    if (!practicante)
      return res.status(404).json({ msg: "Practicante principal no encontrado" });

    // Determinar estado según porcentaje
    let estado = "Pendiente";
    if (porcentaje > 0 && porcentaje < 100) estado = "En progreso";
    if (porcentaje === 100) estado = "Finalizada";

    // Crear tarea
    const tarea = new Tarea({
      nombre,
      descripcion,
      prioridad,
      fechaFinalizacion,
      archivos,
      enlace,
      practicanteAsignado,
      creadoPor,
      porcentaje,
      estado,
      colaboradores: [] // inicialmente vacío
    });

    await tarea.save();

    const tareaPopulada = await Tarea.findById(tarea._id)
      .populate("practicanteAsignado", "nombre apellido email")
      .populate("colaboradores", "nombre apellido email")
      .populate("creadoPor", "nombre apellido email");

    res.json({
      msg: "Tarea creada correctamente",
      tarea: tareaPopulada
    });
  } catch (err) {
    console.error("❌ Error al crear tarea:", err);
    res.status(500).json({ msg: "Error al crear la tarea" });
  }
};

// Obtener todas las tareas
export const obtenerTareas = async (req, res) => {
  try {
    const tareas = await Tarea.find()
      .populate("practicanteAsignado", "nombre apellido email")
      .populate("colaboradores", "nombre apellido email")
      .populate("creadoPor", "nombre apellido email");

    res.json(tareas);
  } catch (err) {
    console.error("❌ Error al obtener tareas:", err);
    res.status(500).json({ msg: "Error al cargar tareas" });
  }
};

// Obtener tareas por practicante (principal o colaborador)
export const obtenerTareasPorPracticante = async (req, res) => {
  const { idPracticante } = req.params;

  try {
    const tareas = await Tarea.find({
      $or: [
        { practicanteAsignado: idPracticante },
        { colaboradores: idPracticante }
      ]
    })
      .populate("practicanteAsignado", "nombre apellido email")
      .populate("colaboradores", "nombre apellido email")
      .populate("creadoPor", "nombre apellido email");

    res.json(tareas);
  } catch (err) {
    console.error("❌ Error al obtener:", err);
    res.status(500).json({ msg: "No se pudieron cargar las tareas." });
  }
};

// Actualizar tarea
export const actualizarTarea = async (req, res) => {
  const { id } = req.params;

  try {
    const { porcentaje } = req.body;

    // Estado automático
    if (porcentaje !== undefined) {
      if (porcentaje === 0) req.body.estado = "Pendiente";
      else if (porcentaje > 0 && porcentaje < 100) req.body.estado = "En progreso";
      else if (porcentaje === 100) req.body.estado = "Finalizada";
    }

    const tareaActualizada = await Tarea.findByIdAndUpdate(id, req.body, {
      new: true
    })
      .populate("practicanteAsignado", "nombre apellido email")
      .populate("colaboradores", "nombre apellido email")
      .populate("creadoPor", "nombre apellido email");

    res.json(tareaActualizada);
  } catch (err) {
    console.error("❌ Error al actualizar tarea:", err);
    res.status(500).json({ msg: "Error al actualizar la tarea" });
  }
};

// 👤 Un practicante se une como colaborador
export const unirseATarea = async (req, res) => {
  const { id } = req.params; // ID tarea
  const { practicanteId } = req.body;

  try {
    const tarea = await Tarea.findById(id);
    if (!tarea) return res.status(404).json({ msg: "Tarea no encontrada" });

    // Evitar duplicados
    const yaExiste = tarea.colaboradores.includes(practicanteId);
    if (yaExiste)
      return res.json({ msg: "Ya estás unido a esta tarea como colaborador" });

    // Evitar que se una el practicante principal
    if (tarea.practicanteAsignado.toString() === practicanteId)
      return res.json({ msg: "Ya eres el practicante principal de esta tarea" });

    tarea.colaboradores.push(practicanteId);
    await tarea.save();

    const tareaActualizada = await Tarea.findById(id)
      .populate("practicanteAsignado", "nombre apellido email")
      .populate("colaboradores", "nombre apellido email")
      .populate("creadoPor", "nombre apellido email");

    res.json(tareaActualizada);
  } catch (err) {
    console.error("❌ Error al unirse a tarea:", err);
    res.status(500).json({ msg: "Error al unirse a la tarea" });
  }
};

// ❌ Remover colaborador
export const removerColaborador = async (req, res) => {
  const { id } = req.params; // ID tarea
  const { practicanteId } = req.body;

  try {
    const tarea = await Tarea.findById(id);
    if (!tarea) return res.status(404).json({ msg: "Tarea no encontrada" });

    tarea.colaboradores = tarea.colaboradores.filter(
      (p) => p.toString() !== practicanteId
    );

    await tarea.save();

    res.json({ msg: "Colaborador eliminado" });
  } catch (err) {
    console.error("❌ Error al remover colaborador:", err);
    res.status(500).json({ msg: "Error al remover colaborador" });
  }
};

// Eliminar tarea
export const eliminarTarea = async (req, res) => {
  const { id } = req.params;

  try {
    await Tarea.findByIdAndDelete(id);
    res.json({ msg: "Tarea eliminada correctamente" });
  } catch (err) {
    console.error("❌ Error al eliminar tarea:", err);
    res.status(500).json({ msg: "Error al eliminar la tarea" });
  }
};

// ====================== NUEVO ======================
// Obtener practicantes vinculados a un trabajador específico
export const obtenerPracticantesPorTrabajador = async (req, res) => {
  const { trabajadorId } = req.params;

  try {
    const practicantes = await Practicante.find({ trabajadorVinculado: trabajadorId });
    res.json(practicantes);
  } catch (err) {
    console.error("❌ Error al obtener practicantes:", err);
    res.status(500).json({ msg: "Error al cargar practicantes" });
  }
};
