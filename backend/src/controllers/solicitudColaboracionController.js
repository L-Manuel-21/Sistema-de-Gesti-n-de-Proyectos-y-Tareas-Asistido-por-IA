import SolicitudColaboracion from "../models/SolicitudColaboracion.js";
import Tarea from "../models/Tarea.js";
import { io } from "../server.js";

// ---------------------------------------------------
// CREAR SOLICITUD
// ---------------------------------------------------
export const crearSolicitud = async (req, res) => {
  const { tareaId, practicanteId, trabajadorDestinoId, mensaje } = req.body;

  if (!tareaId || !practicanteId || !trabajadorDestinoId) {
    return res.status(400).json({ ok: false, error: "Faltan datos obligatorios." });
  }

  try {
    const existente = await SolicitudColaboracion.findOne({
      tarea: tareaId,
      practicanteSolicitante: practicanteId,
      estado: "pendiente",
    });

    if (existente) {
      return res.json({
        ok: false,
        error: "Ya existe una solicitud pendiente para esta tarea.",
      });
    }

    const nuevaSolicitud = new SolicitudColaboracion({
      tarea: tareaId,
      practicanteSolicitante: practicanteId,
      trabajadorDestino: trabajadorDestinoId,
      mensaje: mensaje || "",
      estado: "pendiente",
    });

    await nuevaSolicitud.save();

    const solicitudPopulada = await SolicitudColaboracion.findById(
      nuevaSolicitud._id
    )
      .populate("tarea", "nombre descripcion estado prioridad")
      .populate("practicanteSolicitante", "nombre apellido email");

    // 🔔 SOLO PARA EL TRABAJADOR
    io.to(trabajadorDestinoId).emit("nuevaSolicitud", solicitudPopulada);

    return res.json({ ok: true, solicitud: solicitudPopulada });
  } catch (error) {
    console.error("Error crear solicitud:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};

// ---------------------------------------------------
// OBTENER SOLICITUDES PENDIENTES
// ---------------------------------------------------
export const obtenerSolicitudesParaTrabajador = async (req, res) => {
  const { trabajadorId } = req.params;

  try {
    const solicitudes = await SolicitudColaboracion.find({
      trabajadorDestino: trabajadorId,
      estado: "pendiente",
    })
      .populate("tarea", "nombre descripcion estado prioridad")
      .populate("practicanteSolicitante", "nombre apellido email");

    return res.json({ ok: true, solicitudes });
  } catch (error) {
    console.error("Error obtener solicitudes:", error);
    return res.status(500).json({
      ok: false,
      error: "No se pudieron cargar las solicitudes.",
    });
  }
};

// ---------------------------------------------------
// ACEPTAR SOLICITUD
// ---------------------------------------------------
export const aceptarSolicitud = async (req, res) => {
  const { solicitudId } = req.params;

  try {
    const solicitud = await SolicitudColaboracion.findById(solicitudId)
      .populate("tarea", "nombre")
      .populate("practicanteSolicitante", "_id nombre apellido")
      .populate("trabajadorDestino", "_id nombre apellido");

    if (!solicitud) {
      return res.status(404).json({ ok: false, error: "Solicitud no encontrada." });
    }

    solicitud.estado = "aceptado";
    await solicitud.save();

    await Tarea.findByIdAndUpdate(solicitud.tarea._id, {
      $addToSet: { colaboradores: solicitud.practicanteSolicitante._id },
    });

    // 🧠 SOLO CHAT IA
    io.to(solicitud.practicanteSolicitante._id.toString()).emit(
      "ia-notificacion",
      {
        tipo: "aceptada",
        texto: `✅ El trabajador **${solicitud.trabajadorDestino.nombre} ${solicitud.trabajadorDestino.apellido}** aceptó tu solicitud de colaboración para la tarea **"${solicitud.tarea.nombre}"**.`,
      }
    );

    io.to(solicitud.trabajadorDestino._id.toString()).emit(
      "solicitudActualizada",
      solicitud
    );

    return res.json({ ok: true, solicitud });
  } catch (error) {
    console.error("Error aceptar solicitud:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};

// ---------------------------------------------------
// RECHAZAR SOLICITUD
// ---------------------------------------------------
export const rechazarSolicitud = async (req, res) => {
  const { solicitudId } = req.params;

  try {
    const solicitud = await SolicitudColaboracion.findById(solicitudId)
      .populate("tarea", "nombre")
      .populate("practicanteSolicitante", "_id nombre apellido")
      .populate("trabajadorDestino", "_id nombre apellido");

    if (!solicitud) {
      return res.status(404).json({ ok: false, error: "Solicitud no encontrada." });
    }

    solicitud.estado = "rechazado";
    await solicitud.save();

    // 🧠 SOLO CHAT IA
    io.to(solicitud.practicanteSolicitante._id.toString()).emit(
      "ia-notificacion",
      {
        tipo: "rechazada",
        texto: `❌ El trabajador **${solicitud.trabajadorDestino.nombre} ${solicitud.trabajadorDestino.apellido}** rechazó tu solicitud de colaboración para la tarea **"${solicitud.tarea.nombre}"**.`,
      }
    );

    io.to(solicitud.trabajadorDestino._id.toString()).emit(
      "solicitudActualizada",
      solicitud
    );

    return res.json({ ok: true, solicitud });
  } catch (error) {
    console.error("Error rechazar solicitud:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};

// ---------------------------------------------------
// MARCAR COMO LEÍDA
// ---------------------------------------------------
export const marcarLeida = async (req, res) => {
  const { solicitudId } = req.params;

  try {
    const solicitud = await SolicitudColaboracion.findById(solicitudId);
    if (!solicitud) {
      return res.status(404).json({ ok: false, error: "Solicitud no encontrada." });
    }

    solicitud.leído = true;
    await solicitud.save();

    return res.json({ ok: true, solicitud });
  } catch (error) {
    console.error("Error marcar como leída:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};
