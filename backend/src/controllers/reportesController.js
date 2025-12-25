import ReporteTarea from "../models/ReporteTarea.js";

// Crear reporte con varias tareas
export const crearReporte = async (req, res) => {
  try {
    const { usuarioId, tareas, totalHoras, coordinadores } = req.body;

    if (!Array.isArray(tareas) || tareas.length === 0) {
      return res.status(400).json({ error: "Debe enviar al menos una tarea" });
    }

    const reporte = await ReporteTarea.create({
      usuario: usuarioId,
      tareas,
      totalHoras: totalHoras || "0m",
      coordinadores: coordinadores || "Desconocido",
    });

    res.status(201).json({ reporte });
  } catch (err) {
    console.error("❌ Error al crear el reporte:", err);
    res.status(500).json({ error: "Error al crear el reporte" });
  }
};

// Obtener reportes de un practicante
export const obtenerReportes = async (req, res) => {
  try {
    const { practicanteId } = req.params;

    const reportes = await ReporteTarea.find({ usuario: practicanteId })
      .sort({ fecha: -1 });

    res.status(200).json({ reportes });
  } catch (err) {
    console.error("❌ Error al obtener reportes:", err);
    res.status(500).json({ error: "Error al obtener los reportes" });
  }
};
