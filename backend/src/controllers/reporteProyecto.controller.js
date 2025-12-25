import ReporteProyecto from "../models/ReporteProyecto.js";

/* =========================
   Crear reporte de proyecto
========================= */
export const crearReporteProyecto = async (req, res) => {
  try {
    const { usuarioId, proyectos, totalHoras } = req.body;

    if (!usuarioId || !proyectos || proyectos.length === 0) {
      return res.status(400).json({
        msg: "usuarioId y proyectos son obligatorios",
      });
    }

    const nuevoReporte = new ReporteProyecto({
      usuario: usuarioId, // 🔑 mapeo correcto
      proyectos,
      totalHoras,
    });

    await nuevoReporte.save();

    res.status(201).json({
      msg: "Reporte de proyecto creado correctamente",
      reporte: nuevoReporte,
    });
  } catch (error) {
    console.error("❌ Error creando reporte de proyecto:", error);
    res.status(500).json({ msg: "Error del servidor" });
  }
};

/* =========================
   Obtener todos los reportes
========================= */
export const obtenerReportesProyecto = async (req, res) => {
  try {
    const reportes = await ReporteProyecto.find()
      .populate("usuario", "nombre email")
      .sort({ fecha: -1 });

    res.json(reportes);
  } catch (error) {
    console.error("❌ Error obteniendo reportes:", error);
    res.status(500).json({ msg: "Error del servidor" });
  }
};

/* ==================================
   Obtener reportes por trabajador
================================== */
export const obtenerReportesPorTrabajador = async (req, res) => {
  try {
    const { usuarioId } = req.params;

    const reportes = await ReporteProyecto.find({ usuario: usuarioId })
      .populate("usuario", "nombre email")
      .sort({ fecha: -1 });

    res.json(reportes);
  } catch (error) {
    console.error("❌ Error obteniendo reportes del trabajador:", error);
    res.status(500).json({ msg: "Error del servidor" });
  }
};

/* =========================
   Obtener reporte por ID
========================= */
export const obtenerReportePorId = async (req, res) => {
  try {
    const { id } = req.params;

    const reporte = await ReporteProyecto.findById(id)
      .populate("usuario", "nombre email");

    if (!reporte) {
      return res.status(404).json({ msg: "Reporte no encontrado" });
    }

    res.json(reporte);
  } catch (error) {
    console.error("❌ Error obteniendo reporte:", error);
    res.status(500).json({ msg: "Error del servidor" });
  }
};

// PUT /proyecto/:id/tiempo
export const actualizarTiempoProyecto = async (req, res) => {
  try {
    const { horas, minutos } = req.body;
    const proyecto = await Proyecto.findById(req.params.id);

    if (!proyecto) return res.status(404).json({ msg: "Proyecto no encontrado" });

    // Acumular tiempo si ya tenía
    proyecto.horas = (proyecto.horas || 0) + horas;
    proyecto.minutos = (proyecto.minutos || 0) + minutos;

    // Ajustar minutos > 60
    if (proyecto.minutos >= 60) {
      proyecto.horas += Math.floor(proyecto.minutos / 60);
      proyecto.minutos = proyecto.minutos % 60;
    }

    await proyecto.save();

    res.json({ msg: "Tiempo del proyecto actualizado", proyecto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error del servidor" });
  }
};
