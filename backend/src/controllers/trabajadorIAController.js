// src/controllers/trabajadorIAController.js
import { IA } from "../IA/IAClient.js";
import Proyecto from "../models/Proyecto.js";
import Tarea from "../models/Tarea.js";
import Trabajador from "../models/Trabajador.js";
import Practicante from "../models/Practicante.js";
import { io } from "../server.js"; // socket global

export const askTrabajadorIA = async (req, res) => {
  console.log("📩 Request recibido trabajador:", req.body);

  const { prompt, trabajadorId } = req.body;

  if (!prompt?.trim()) 
    return res.status(400).json({ ok: false, error: "El campo 'prompt' es obligatorio." });

  if (!trabajadorId) 
    return res.status(400).json({ ok: false, error: "Debes enviar el ID del trabajador." });

  try {
    // Obtener trabajador
    const trabajador = await Trabajador.findById(trabajadorId);
    if (!trabajador) 
      return res.status(404).json({ ok: false, error: "Trabajador no encontrado." });

    // Detección rápida de comando para Google Meet
    if (/crear enlace (meet|sala de meet|google meet)/i.test(prompt)) {
      return res.json({
        ok: true,
        answer: "Aquí tienes tu enlace de Google Meet: https://meet.google.com/landing"
      });
    }

    // Obtener practicante vinculado
    const practicante = await Practicante.findOne({ trabajadorVinculado: trabajadorId });
    if (!practicante) 
      return res.json({ ok: true, answer: "No tienes un practicante vinculado actualmente." });

    // Obtener proyectos del trabajador
    const proyectos = await Proyecto.find({ trabajadoresAsignados: trabajadorId });

    // Obtener tareas del practicante
    const tareasPract = await Tarea.find({
      $or: [
        { creadoPor: practicante._id },
        { practicanteAsignado: practicante._id },
        { colaboradores: practicante._id }
      ]
    })
    .populate("creadoPor", "nombre apellido")
    .populate("practicanteAsignado", "nombre apellido")
    .populate("colaboradores", "nombre apellido");

    // Filtrar tareas
    const tareasEnCurso = tareasPract.filter(t => t.porcentaje >= 1 && t.estado !== "Finalizada");
    const tareasFinalizadas = tareasPract.filter(t => t.estado === "Finalizada");
    const otrasTareas = tareasPract.filter(t => t.porcentaje === 0 && t.estado !== "Finalizada");

    // Formateo Markdown
    const formatTareaMarkdown = (t) => 
      `- **"${t.nombre}"** — Estado: *${t.estado}*, Avance: **${t.porcentaje || 0}%**`;

    let respuestaFormateada = `# Tareas de ${practicante.nombre} ${practicante.apellido}\n\n`;

    respuestaFormateada += tareasEnCurso.length
      ? "## 🟠 Tareas en curso\n" + tareasEnCurso.map(formatTareaMarkdown).join("\n") + "\n\n"
      : "## 🟠 Tareas en curso\nNo hay tareas en curso.\n\n";

    if (tareasFinalizadas.length > 0) {
      respuestaFormateada += "## ✅ Tareas completadas\n" + tareasFinalizadas.map(formatTareaMarkdown).join("\n") + "\n\n";
    }

    if (otrasTareas.length > 0) {
      respuestaFormateada += "## ⚪ Otras tareas asignadas (sin iniciar)\n" + otrasTareas.map(formatTareaMarkdown).join("\n") + "\n\n";
    }

    respuestaFormateada += "*Si deseas que el practicante se enfoque en algo específico, indícalo para priorizar tareas.*";

    // Contexto para IA
    const systemContext = `
Eres un asistente virtual para trabajadores en Alma Industria Creativa E.I.R.L. (Alma Quinta). 
Ayuda al trabajador a entender sus proyectos y las tareas de su practicante vinculado.

=== TRABAJADOR ===
${trabajador.nombre} ${trabajador.apellido}

=== PRACTICANTE ASIGNADO ===
${practicante.nombre} ${practicante.apellido}

=== CONTEXTO DE RESPUESTA ===
Responde de manera clara y organizada con secciones:
- Tareas en curso (porcentaje ≥1%)
- Tareas completadas
- Otras tareas asignadas
Nunca modifiques proyectos ni tareas, solo informa.
`;

    // Llamada a IA
    let respuestaIA = respuestaFormateada;
    try {
      const completion = await IA.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemContext },
          { role: "user", content: `${prompt}\n\n${respuestaFormateada}` }
        ],
        max_tokens: 2000
      });
      respuestaIA = completion.choices[0].message.content;
    } catch (err) {
      console.error("Error IA trabajador:", err);
      respuestaIA = "Ocurrió un error al procesar tu solicitud.";
    }

    return res.json({
      ok: true,
      answer: respuestaIA,
      proyectos,
      tareasPract,
      tareasEnCurso
    });

  } catch (error) {
    console.error("IA Trabajador Error:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};
