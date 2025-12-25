// src/controllers/practicanteIAController.js
import { IA } from "../IA/IAClient.js";
import Tarea from "../models/Tarea.js";
import Practicante from "../models/Practicante.js";
import SolicitudColaboracion from "../models/SolicitudColaboracion.js";
import Trabajador from "../models/Trabajador.js";

// ⭐ Socket.IO Global ⭐
import { io } from "../server.js";

export const askPracticanteIA = async (req, res) => {
  console.log("📩 Request recibido:", req.body);

  const { prompt, practicanteId } = req.body;

  if (!prompt?.trim()) {
    return res.status(400).json({ ok: false, error: "El campo 'prompt' es obligatorio." });
  }

  if (!practicanteId) {
    return res.status(400).json({ ok: false, error: "Debes enviar el ID del practicante." });
  }

  try {
    const practicante = await Practicante.findById(practicanteId)
      .populate("trabajadorVinculado", "nombre apellido email");

    if (!practicante) {
      return res.status(404).json({ ok: false, error: "Practicante no encontrado." });
    }

    const lower = prompt.toLowerCase();

    // ──────────────────────────────
    // 🔹 RESPUESTA DIRECTA DE FORTALEZAS
    // ──────────────────────────────
    if (/fortaleza|fortalezas|mis habilidades|mis skills/i.test(lower)) {
      return res.json({
        ok: true,
        answer: `**Fortalezas de ${practicante.nombre} ${practicante.apellido}:**\n${practicante.fortalezas.map(f => `- ${f}`).join("\n")}`
      });
    }

    // ──────────────────────────────
    // 🔹 Detección de tareas
    // ──────────────────────────────
    const pideMisTareas = /mis tareas|tengo tareas|qué tareas tengo|ver mis tareas|mostrar mis tareas/.test(lower);
    const pideTodas = /todas las tareas|todas|todo|ver todas las tareas|mostrar todas/.test(lower);
    const pidePendientes = /tareas pendientes|pendientes|ver pendientes|mostrar pendientes/.test(lower);

    const prioridadMatch = lower.match(/tareas (alta|media|baja) prioridad/);
    const pidePorPrioridad = !!prioridadMatch;
    const prioridadFiltro = prioridadMatch ? prioridadMatch[1] : null;

    const detallesMatch = lower.match(/tarea\s+(\d+)/);
    const pideDetalle = !!detallesMatch;
    const indiceDetalle = detallesMatch ? parseInt(detallesMatch[1], 10) - 1 : null;

    const tomarMatch = lower.match(/tomar\s+tarea\s+(\d+)|asignarme\s+la\s+tarea\s+(\d+)|quiero\s+tomar\s+la\s+tarea\s+(\d+)/);
    const quiereTomar = !!tomarMatch;
    const indiceTomar = tomarMatch
      ? parseInt(tomarMatch[1] || tomarMatch[2] || tomarMatch[3], 10) - 1
      : null;

    const preguntaSiEsLaUnica = /solo hay esa|es la unica|es la única|esa es la unica|esa es la única/.test(lower);
    const quiereRecomendacion = /recomendación|qué me conviene|tarea me conviene|me conviene/i.test(lower);

    // ──────────────────────────────
    // 📌 CONSULTA DE TAREAS
    // ──────────────────────────────
    let tareas = [];
    let tareasDisponibles = [];

    if (pideMisTareas) {
      tareas = await Tarea.find({
        $or: [{ practicanteAsignado: practicanteId }, { colaboradores: practicanteId }]
      })
        .populate("practicanteAsignado", "nombre apellido")
        .populate("creadoPor", "nombre apellido");
    }

    if (pideTodas || pideDetalle || quiereTomar || preguntaSiEsLaUnica) {
      tareasDisponibles = await Tarea.find({
        practicanteAsignado: { $ne: practicanteId },
        colaboradores: { $ne: practicanteId }
      })
        .populate("practicanteAsignado", "nombre apellido")
        .populate("creadoPor", "nombre apellido");

      if (pidePendientes) {
        tareasDisponibles = tareasDisponibles.filter(t => t.estado !== "completada");
      }

      if (pidePorPrioridad && prioridadFiltro) {
        tareasDisponibles = tareasDisponibles.filter(t => t.prioridad === prioridadFiltro);
      }
    }

    // ──────────────────────────────
    // RESPUESTA ESPECIAL: "solo hay esa"
    // ──────────────────────────────
    if (preguntaSiEsLaUnica) {
      if (tareasDisponibles.length === 1) {
        const t = tareasDisponibles[0];
        return res.json({
          ok: true,
          answer: `✅ Sí, la única tarea disponible que puedes tomar es:\n- **${t.nombre}**\n  - Estado: ${t.estado} (${t.porcentaje}%)\n  - Prioridad: ${t.prioridad}\n  - Creado por: ${t.creadoPor.nombre}`
        });
      } else if (tareasDisponibles.length === 0) {
        return res.json({ ok: true, answer: `No hay tareas disponibles para tomar en este momento.` });
      } else {
        const nombres = tareasDisponibles.map((t, i) => `**[${i + 1}] ${t.nombre}**`).join("\n- ");
        return res.json({ ok: true, answer: `Actualmente hay varias tareas disponibles:\n- ${nombres}` });
      }
    }

    // ──────────────────────────────
    // 🛑 NO HAY TAREAS → RESPUESTA DIRECTA
    // ──────────────────────────────
    if ((pideTodas || pideMisTareas || pidePendientes) && tareasDisponibles.length === 0 && tareas.length === 0) {
      return res.json({ ok: true, answer: "No hay tareas disponibles según tu consulta." });
    }

    // ──────────────────────────────
    // 🆕 TOMAR UNA TAREA
    // ──────────────────────────────
    if (quiereTomar) {
      if (indiceTomar < 0 || indiceTomar >= tareasDisponibles.length) {
        return res.json({ ok: true, answer: `No existe la tarea número ${indiceTomar + 1}.` });
      }

      const tarea = tareasDisponibles[indiceTomar];

      const solicitudExistente = await SolicitudColaboracion.findOne({
        tarea: tarea._id,
        practicanteSolicitante: practicanteId,
        estado: "pendiente"
      });

      if (solicitudExistente) {
        return res.json({ ok: true, answer: `Ya tienes una solicitud pendiente para esta tarea.` });
      }

      const nuevaSolicitud = new SolicitudColaboracion({
        tarea: tarea._id,
        practicanteSolicitante: practicanteId,
        trabajadorDestino: tarea.creadoPor._id,
        estado: "pendiente"
      });

      await nuevaSolicitud.save();

      io.to(tarea.creadoPor._id.toString()).emit("nuevaSolicitud", {
        _id: nuevaSolicitud._id,
        tareaId: tarea._id,
        tarea: tarea.nombre,
        practicante: `${practicante.nombre} ${practicante.apellido}`,
        estado: nuevaSolicitud.estado
      });

      return res.json({
        ok: true,
        answer: `Has solicitado colaborar en **"${tarea.nombre}"**.\nEl trabajador **${tarea.creadoPor.nombre}** revisará tu solicitud.`,
        solicitud: nuevaSolicitud
      });
    }

    // ──────────────────────────────
    // 🔹 ANALIZAR COMPATIBILIDAD TAREAS vs FORTALEZAS
    // ──────────────────────────────
    const analizarCompatibilidad = (tareasList, fortalezas) => {
      return tareasList.map((t, i) => {
        const descripcion = t.descripcion ? t.descripcion.toLowerCase() : "";
        const coincidencias = fortalezas.filter(f => descripcion.includes(f.toLowerCase()));
        const recomendacion = coincidencias.length
          ? `Esta tarea encaja con tus fortalezas: ${coincidencias.join(", ")}`
          : "Esta tarea no se relaciona directamente con tus fortalezas principales";

        return `**[${i + 1}] ${t.nombre}**
- Estado: ${t.estado} (${t.porcentaje}%)
- Prioridad: ${t.prioridad}
- Principal: ${t.practicanteAsignado?.nombre || "N/A"}
- Creado por: ${t.creadoPor?.nombre || "N/A"}${
          quiereRecomendacion ? `\n- Recomendación: ${recomendacion}` : ""
        }`;
      });
    };

    const todasTareas = [...tareas, ...tareasDisponibles];
    const tareasConCompatibilidad = analizarCompatibilidad(todasTareas, practicante.fortalezas);
    const tareasTexto = tareasConCompatibilidad.join("\n\n");

    let detalleTexto = "";
    let tareaDetalle = null;

    if (pideDetalle) {
      if (indiceDetalle >= 0 && indiceDetalle < todasTareas.length) {
        tareaDetalle = todasTareas[indiceDetalle];
        detalleTexto = `=== DETALLES DE LA TAREA ${indiceDetalle + 1} ===
- Nombre: ${tareaDetalle.nombre}
- Descripción: ${tareaDetalle.descripcion || "Sin descripción"}
- Estado: ${tareaDetalle.estado} (${tareaDetalle.porcentaje}%)
- Prioridad: ${tareaDetalle.prioridad}
- Practicante principal: ${tareaDetalle.practicanteAsignado?.nombre || "N/A"}
- Creado por: ${tareaDetalle.creadoPor?.nombre || "N/A"}`;
      } else {
        detalleTexto = `No existe la tarea número ${indiceDetalle + 1}.`;
      }
    }

    // ──────────────────────────────
    // 🤖 IA - RESPUESTA FINAL
    // ──────────────────────────────
    const systemContext = `
Eres un asistente virtual del practicante en Alma Industria Creativa E.I.R.L. (Alma Quinta).
Tu función es ayudar al practicante a entender y gestionar sus tareas de manera clara y segura.

=== PRACTICANTE ===
${practicante.nombre} ${practicante.apellido}

=== FORTALEZAS ===
${practicante.fortalezas.join(", ")}

=== TAREAS CON COMPATIBILIDAD ===
${tareasTexto}

${pideDetalle ? `${detalleTexto}\n` : ""}

Recuerda dar respuestas claras y organizadas, indicando qué tareas son recomendables según las fortalezas del practicante y cuáles no.
`;

    let respuesta = "Puedo ayudarte con lo que necesites.";

    try {
      const completion = await IA.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemContext },
          { role: "user", content: prompt }
        ],
        max_tokens: 2000
      });

      respuesta = completion.choices[0].message.content;
    } catch (err) {
      console.error("Error IA:", err);
    }

    return res.json({
      ok: true,
      answer: respuesta,
      tareasSolicitadas: tareas,
      tareasDisponibles,
      detalle: tareaDetalle || undefined
    });

  } catch (error) {
    console.error("IA Practicante Error:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};
