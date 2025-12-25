// src/controllers/JefeIAController.js
import { IA } from "../IA/IAClient.js";
import Tarea from "../models/Tarea.js";
import Proyecto from "../models/Proyecto.js";
import Practicante from "../models/Practicante.js";
import Trabajador from "../models/Trabajador.js";

export const askJefeIA = async (req, res) => {
  const { prompt, trabajadorId } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({
      ok: false,
      error: "El campo 'prompt' es obligatorio."
    });
  }

  try {
    // === OBTENER DATOS DE BD ===
    const tareas = await Tarea.find()
      .populate("practicanteAsignado", "nombre")
      .limit(50);
    const proyectos = await Proyecto.find()
      .limit(50);
    const practicantes = await Practicante.find().limit(50);
    const trabajadores = trabajadorId
      ? await Trabajador.find({ _id: trabajadorId })
      : await Trabajador.find().limit(50);

    // === RESUMEN TRABAJADOR/PRÁCTICANTE ===
    const trabajadoresResumen = trabajadores.length
      ? trabajadores
          .map(t => {
            // Filtrar tareas asignadas a este trabajador
            const tareasAsignadas = tareas
              .filter(task => task.trabajadorAsignado?.toString() === t._id.toString())
              .map(task => `• ${task.nombre} — ${task.estado} (${task.porcentaje}%)`)
              .join("\n") || "No tiene tareas asignadas.";

            // Filtrar proyectos asignados a este trabajador
            const proyectosAsignados = proyectos
              .filter(p => p.trabajadoresAsignados?.map(id => id.toString()).includes(t._id.toString()))
              .map(p => {
                const inicio = p.fechaInicio ? p.fechaInicio.toLocaleDateString() : "No definido";
                const entrega = p.fechaEntrega ? p.fechaEntrega.toLocaleDateString() : "No definida";
                return `• ${p.nombre} — ${p.estado} (${p.porcentaje}%) — Tipo: ${p.tipoProyecto} — Inicio: ${inicio} — Entrega: ${entrega}`;
              })
              .join("\n") || "No tiene proyectos asignados.";

            return (
              `• ${t.nombre} ${t.apellido}\n` +
              `  Rol: ${t.rolTrabajo}\n` +
              `  Email: ${t.email}\n` +
              `  Tareas:\n${tareasAsignadas}\n` +
              `  Proyectos:\n${proyectosAsignados}\n`
            );
          })
          .join("\n")
      : "No hay trabajadores registrados.\n";

    const practicantesResumen = practicantes.length
      ? practicantes
          .map(p => {
            // Filtrar tareas asignadas al practicante
            const tareasAsignadas = tareas
              .filter(task => task.practicanteAsignado?.toString() === p._id.toString())
              .map(task => `• ${task.nombre} — ${task.estado} (${task.porcentaje}%)`)
              .join("\n") || "No tiene tareas asignadas.";

            return (
              `• ${p.nombre} — Rol: ${p.rol || "Practicante"}\n` +
              `  Tareas:\n${tareasAsignadas}`
            );
          })
          .join("\n")
      : "No hay practicantes registrados.\n";

    const tareasResumen = tareas.length
      ? tareas
          .map(t => (
            `• ${t.nombre} — ${t.estado} (${t.porcentaje}%)\n` +
            `  Practicante: ${t.practicanteAsignado?.nombre || "No asignado"}\n` +
            `  Prioridad: ${t.prioridad || "No definido"}`
          ))
          .join("\n")
      : "No hay tareas registradas.\n";

    const proyectosResumen = proyectos.length
      ? proyectos
          .map(p => {
            const inicio = p.fechaInicio ? p.fechaInicio.toLocaleDateString() : "No definido";
            const entrega = p.fechaEntrega ? p.fechaEntrega.toLocaleDateString() : "No definida";
            const trabajadoresAsignados = p.trabajadoresAsignados?.length
              ? p.trabajadoresAsignados.map(id => {
                  const t = trabajadores.find(tw => tw._id.toString() === id.toString());
                  return t ? t.nombre : "Desconocido";
                }).join(", ")
              : "No asignados";
            return (
              `• ${p.nombre} — ${p.estado} (${p.porcentaje}%)\n` +
              `  Tipo: ${p.tipoProyecto}\n` +
              `  Inicio: ${inicio}\n` +
              `  Entrega: ${entrega}\n` +
              `  Trabajadores asignados: ${trabajadoresAsignados}`
            );
          })
          .join("\n")
      : "No hay proyectos registrados.\n";

    // === CONTEXTO PARA LA IA COMO JEFE ===
    const systemContext =
      `Eres el jefe de la compañía.\n` +
      `Responde de manera profesional, clara y directa.\n` +
      `No inventes información, solo usa los datos reales.\n\n` +
      `=== TRABAJADORES ===\n${trabajadoresResumen}\n\n` +
      `=== PRACTICANTES ===\n${practicantesResumen}\n\n` +
      `=== TAREAS ===\n${tareasResumen}\n\n` +
      `=== PROYECTOS ===\n${proyectosResumen}`;

    // === PETICIÓN A LA IA ===
    const completion = await IA.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 400,
      messages: [
        { role: "system", content: systemContext },
        { role: "user", content: prompt }
      ]
    });

    return res.json({
      ok: true,
      answer: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("JefeIA Error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};
