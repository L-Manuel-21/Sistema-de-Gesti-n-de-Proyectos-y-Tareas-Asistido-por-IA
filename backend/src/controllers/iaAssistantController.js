import { IA } from "../IA/IAClient.js";
import Tarea from "../models/Tarea.js";
import Proyecto from "../models/Proyecto.js";
import Practicante from "../models/Practicante.js";
import Trabajador from "../models/Trabajador.js"; // <--- AGREGADO

export const askEnterpriseIA = async (req, res) => {
  const { prompt } = req.body;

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
      .limit(10);

    const proyectos = await Proyecto.find().limit(10);
    const practicantes = await Practicante.find().limit(50);
    const trabajadores = await Trabajador.find().limit(50); // <--- NUEVO

    // === RESUMEN TRABAJADORES ===
    const trabajadoresResumen = trabajadores.length
      ? trabajadores
          .map(t => {
            return (
              `• ${t.nombre} ${t.apellido}\n` +
              `  Rol de trabajo: ${t.rolTrabajo}\n` +
              `  Email: ${t.email}\n`
            );
          })
          .join("\n")
      : "No hay trabajadores registrados.\n";

    // === RESUMEN PRACTICANTES ===
    const practicantesResumen = practicantes.length
      ? practicantes
          .map(p => `• ${p.nombre} — Rol: ${p.rol || "Practicante"}`)
          .join("\n")
      : "No hay practicantes registrados.\n";

    // === RESUMEN TAREAS ===
    const tareasResumen = tareas.length
      ? tareas
          .map(t => {
            return (
              `• ${t.nombre} — ${t.estado} (${t.porcentaje}%)\n` +
              `  Practicante: ${t.practicanteAsignado?.nombre || "No asignado"}\n` +
              `  Prioridad: ${t.prioridad}\n`
            );
          })
          .join("\n")
      : "No hay tareas registradas.\n";

    // === RESUMEN PROYECTOS ===
    const proyectosResumen = proyectos.length
      ? proyectos
          .map(p => {
            const inicio = p.fechaInicio
              ? p.fechaInicio.toLocaleDateString()
              : "No definido";

            const entrega = p.fechaEntrega
              ? p.fechaEntrega.toLocaleDateString()
              : "No definida";

            return (
              `• ${p.nombre} — ${p.estado} (${p.porcentaje}%)\n` +
              `  Tipo: ${p.tipoProyecto}\n` +
              `  Inicio: ${inicio}\n` +
              `  Entrega: ${entrega}\n`
            );
          })
          .join("\n")
      : "No hay proyectos registrados.\n";

    // === CONTEXTO COMPLETO PARA LA IA ===
    const systemContext =
      `Eres el asistente empresarial de la compañía.\n` +
      `Responde únicamente con los datos reales, sin inventar.\n\n` +

      `=== TRABAJADORES (${trabajadores.length}) ===\n${trabajadoresResumen}\n\n` +

      `=== PRACTICANTES (${practicantes.length}) ===\n${practicantesResumen}\n\n` +

      `=== TAREAS (${tareas.length}) ===\n${tareasResumen}\n\n` +

      `=== PROYECTOS (${proyectos.length}) ===\n${proyectosResumen}`;

    // === PETICIÓN A LA IA ===
    const completion = await IA.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 250,
      messages: [
        { role: "system", content: systemContext },
        { role: "user", content: prompt }
      ]
    });

    return res.json({
      ok: true,
      answer: completion.choices[0].message.content,

      // === ENVÍO AL FRONTEND ===
      tareas: tareas.map(t => ({
        id: t._id,
        nombre: t.nombre,
        estado: t.estado,
        porcentaje: t.porcentaje,
        prioridad: t.prioridad,
        practicante: t.practicanteAsignado?.nombre || "No asignado",
        descripcion: t.descripcion,
        fechaAsignacion: t.fechaAsignacion,
        fechaFinalizacion: t.fechaFinalizacion,
        enlace: t.enlace,
        archivos: t.archivos
      })),

      proyectos: proyectos.map(p => ({
        id: p._id,
        nombre: p.nombre,
        estado: p.estado,
        porcentaje: p.porcentaje,
        tipoProyecto: p.tipoProyecto,
        fechaInicio: p.fechaInicio,
        fechaEntrega: p.fechaEntrega,
        descripcion: p.descripcion,
        enlaceFigma: p.enlaceFigma
      })),

      practicantes: practicantes.map(p => ({
        id: p._id,
        nombre: p.nombre,
        rol: p.rol || "Practicante"
      })),

      trabajadores: trabajadores.map(t => ({
        id: t._id,
        nombre: t.nombre,
        apellido: t.apellido,
        email: t.email,
        telefono: t.telefono,
        rolTrabajo: t.rolTrabajo
      }))
    });

  } catch (error) {
    console.error("IA Asistente Error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};
