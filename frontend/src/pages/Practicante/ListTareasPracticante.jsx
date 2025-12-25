import { useState, useEffect } from "react";
import API from "../../services/api";
import "./ListTareasPracticante.css";

export default function ListTareasPracticante() {
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};
  const usuarioId = usuario._id || usuario.id;

  const [tareasPropias, setTareasPropias] = useState([]);
  const [tareasColaborador, setTareasColaborador] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detalleVisible, setDetalleVisible] = useState({});
  const [taking, setTaking] = useState({});
  const [reportes, setReportes] = useState([]);
  const [tiempoTareas, setTiempoTareas] = useState({});
  const [tareaEnCurso, setTareaEnCurso] = useState(null);
  const [vista, setVista] = useState("asignadas");
  const [tiempoActual, setTiempoActual] = useState(0);
  const [porcentajeInicioTarea, setPorcentajeInicioTarea] = useState({});

  // ================================
  // Cargar tareas
  // ================================
  useEffect(() => {
    const fetchTareas = async () => {
      try {
        const resTareas = await API.get(`/tareas/practicante/${usuarioId}`);
        const todas = resTareas.data;

        const propias = todas.filter(
          (t) =>
            String(t.practicanteAsignado?._id || t.practicanteAsignado) ===
            String(usuarioId)
        );

        const colaborador = todas.filter(
          (t) =>
            Array.isArray(t.colaboradores) &&
            t.colaboradores.some(
              (c) => String(c._id || c) === String(usuarioId)
            )
        );

        setTareasPropias(propias);
        setTareasColaborador(colaborador);
      } catch (err) {
        console.error("❌ Error al cargar tareas:", err);
      } finally {
        setLoading(false);
      }
    };

    if (usuarioId) fetchTareas();
    else setLoading(false);
  }, [usuarioId]);

  // ================================
  // Restaurar tarea en curso desde localStorage
  // ================================
  useEffect(() => {
    const guardado = localStorage.getItem("tareaEnCurso");
    if (guardado) {
      const { tareaId, inicio, porcentajeInicio } = JSON.parse(guardado);
      setTareaEnCurso(tareaId);
      setTiempoTareas((prev) => ({ ...prev, [tareaId]: inicio }));
      setPorcentajeInicioTarea((prev) => ({ ...prev, [tareaId]: porcentajeInicio }));
    }
  }, []);

  // ================================
  // Contador en tiempo real
  // ================================
  useEffect(() => {
    let interval = null;

    if (tareaEnCurso && tiempoTareas[tareaEnCurso]) {
      interval = setInterval(() => {
        const inicio = tiempoTareas[tareaEnCurso];
        const segundos = Math.floor((Date.now() - inicio) / 1000);
        setTiempoActual(segundos);
      }, 1000);
    } else {
      setTiempoActual(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [tareaEnCurso, tiempoTareas]);

  const toggleDetalle = (id) => {
    setDetalleVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getEstado = (porcentaje) => {
    if (porcentaje === 0) return "Pendiente";
    if (porcentaje > 0 && porcentaje < 100) return "En progreso";
    return "Finalizada";
  };

  const handlePorcentajeChange = async (tareaId, valor) => {
    let nuevoPorcentaje = Number(valor);
    if (isNaN(nuevoPorcentaje) || nuevoPorcentaje < 0) nuevoPorcentaje = 0;
    if (nuevoPorcentaje > 100) nuevoPorcentaje = 100;

    try {
      const res = await API.put(`/tareas/${tareaId}`, {
        porcentaje: nuevoPorcentaje,
      });

      const actualizarLista = (lista) =>
        lista.map((t) =>
          t._id === tareaId
            ? { ...t, porcentaje: res.data.porcentaje, estado: getEstado(res.data.porcentaje) }
            : t
        );

      setTareasPropias((prev) => actualizarLista(prev));
      setTareasColaborador((prev) => actualizarLista(prev));
    } catch (err) {
      console.error("Error al actualizar porcentaje:", err);
      alert("No se pudo actualizar el porcentaje");
    }
  };

  const toNombre = (p) => (p ? `${p.nombre} ${p.apellido}` : "Desconocido");

  const estaAsignado = (t) => {
    if (!usuarioId) return false;
    if (String(t.practicanteAsignado?._id || t.practicanteAsignado) === String(usuarioId))
      return true;
    if (Array.isArray(t.colaboradores)) {
      return t.colaboradores.some((c) => String(c._id || c) === String(usuarioId));
    }
    return false;
  };

  const puedeEditar = (t) => {
    if (!Array.isArray(t.colaboradores) || t.colaboradores.length === 0) return true;
    return t.colaboradores.some((c) => String(c._id || c) === String(usuarioId));
  };

  const handleTakeTask = async (tarea) => {
    if (estaAsignado(tarea)) return alert("Ya estás asignado a esta tarea.");

    setTaking((s) => ({ ...s, [tarea._id]: true }));

    try {
      const res = await API.post(`/tareas/unirse/${tarea._id}`, { practicanteId: usuarioId });
      const tareaAct = res.data;

      if (String(tareaAct.practicanteAsignado?._id) === String(usuarioId)) {
        setTareasPropias((prev) => prev.map((t) => (t._id === tareaAct._id ? tareaAct : t)));
      } else {
        setTareasColaborador((prev) => prev.map((t) => (t._id === tareaAct._id ? tareaAct : t)));
      }
    } catch (err) {
      console.error(err);
      alert("No se pudo unir a la tarea");
    } finally {
      setTaking((s) => ({ ...s, [tarea._id]: false }));
    }
  };

  // ================================
  // Iniciar tarea
  // ================================
  const handleIniciarTarea = (tareaId) => {
    if (tareaEnCurso) return alert("Debes finalizar la tarea actual antes de iniciar otra.");

    const tarea = tareasPropias.find((t) => t._id === tareaId) || tareasColaborador.find((t) => t._id === tareaId);

    const inicio = Date.now();

    setTiempoTareas((prev) => ({ ...prev, [tareaId]: inicio }));
    setPorcentajeInicioTarea((prev) => ({ ...prev, [tareaId]: tarea?.porcentaje || 0 }));
    setTareaEnCurso(tareaId);

    // Guardar en localStorage
    localStorage.setItem("tareaEnCurso", JSON.stringify({
      tareaId,
      inicio,
      porcentajeInicio: tarea?.porcentaje || 0
    }));
  };

  const formatTime = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    if (horas > 0) return `${horas}h ${minutos}m`;
    return `${minutos}m`;
  };

  const formatTimeLive = (segundos) => {
    const h = Math.floor(segundos / 3600);
    const m = Math.floor((segundos % 3600) / 60);
    const s = segundos % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // ================================
  // Finalizar tarea
  // ================================
  const handleFinalizarTarea = (tareaId) => {
    const startTime = tiempoTareas[tareaId];
    if (!startTime) return alert("Debes iniciar la tarea primero");

    const tarea = tareasPropias.find((t) => t._id === tareaId) || tareasColaborador.find((t) => t._id === tareaId);
    const porcentajeInicio = porcentajeInicioTarea[tareaId] ?? 0;
    const porcentajeFinal = tarea.porcentaje ?? 0;

    if (porcentajeFinal <= porcentajeInicio) {
      return alert(`El porcentaje final (${porcentajeFinal}%) debe ser mayor al inicial (${porcentajeInicio}%).`);
    }

    const tiempoSegundos = Math.floor((Date.now() - startTime) / 1000);
    const tiempoFormateado = formatTime(tiempoSegundos);

    setReportes((prev) => [
      ...prev,
      {
        nombreTarea: tarea.nombre,
        texto: `[${tarea.nombre}] Descripcion [${porcentajeInicio}% - ${porcentajeFinal}%] ${tiempoFormateado}`,
        creador: toNombre(tarea.creadoPor),
        porcentajeInicio,
        porcentajeFinal,
        tiempo: tiempoFormateado,
        descripcion: tarea.descripcion,
        tareaId,
      },
    ]);

    setTiempoTareas((prev) => ({ ...prev, [tareaId]: null }));
    setPorcentajeInicioTarea((prev) => ({ ...prev, [tareaId]: null }));
    setTareaEnCurso(null);
    setTiempoActual(0);

    // Limpiar tarea en curso del localStorage
    localStorage.removeItem("tareaEnCurso");
  };

  // ================================
  // Generar reporte
  // ================================
  const generarReporte = async () => {
    if (reportes.length === 0) return alert("No hay tareas finalizadas para generar reporte.");

    const totalSegundos = reportes.reduce((acc, r) => {
      const match = r.tiempo.match(/(\d+)m/);
      return match ? acc + parseInt(match[1]) * 60 : acc;
    }, 0);

    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const tiempoTotal = horas > 0 ? `${horas}:${minutos.toString().padStart(2, "0")}h` : `${minutos}m`;

    const coordinadores = [...new Set(reportes.map((r) => r.creador))].join(", ");

    try {
      // 1️⃣ Guardar reporte en backend
      await API.post("/reportes", {
        usuarioId,
        tareas: reportes,
        totalHoras: tiempoTotal,
        coordinadores,
      });

      // 2️⃣ Actualizar cada tarea en backend como Finalizada
      await Promise.all(
        reportes.map((r) =>
          API.put(`/tareas/${r.tareaId}`, {
            porcentaje: 100,
            estado: "Finalizada",
            fechaFinalizacion: new Date().toISOString(),
          })
        )
      );

      // 3️⃣ Actualizar localmente solo las tareas finalizadas
      const actualizarTareas = (lista) =>
        lista.map((t) =>
          reportes.some((r) => r.tareaId === t._id)
            ? { ...t, porcentaje: 100, estado: "Finalizada", fechaFinalizacion: new Date().toISOString() }
            : t
        );

      setTareasPropias((prev) => actualizarTareas(prev));
      setTareasColaborador((prev) => actualizarTareas(prev));
    } catch (err) {
      console.error("❌ Error guardando reporte o actualizando tareas:", err);
      return alert("Error al generar reporte. Intenta nuevamente.");
    }

    setReportes([]);
    localStorage.removeItem("reportesSesion");
    alert("Reporte generado correctamente.");
  };

  // ================================
  // Render Tarea
  // ================================
  const renderTarea = (t) => {
    const hayColaboradores = Array.isArray(t.colaboradores) && t.colaboradores.length > 0;
    const tareaIniciada = !!tiempoTareas[t._id];

    return (
      <div className="tarea-card" key={t._id}>
        <div className="tarea-header">
          <div className="tarea-info">
            <strong>{t.nombre}</strong>
            <br />
            <small><strong>prioridad:</strong> {t.prioridad}</small><br />
            <small><strong>estado:</strong> {t.estado}</small><br />
            <small>Creador: {toNombre(t.creadoPor)}</small><br />
            <small>Principal: {toNombre(t.practicanteAsignado)}</small><br />
            <small>
              Colaboradores: {hayColaboradores ? t.colaboradores.map((c) => toNombre(c)).join(", ") : "Ninguno"}
            </small>

            {tareaEnCurso === t._id && (
              <div className="contador-tiempo">
                ⏱ <strong>{formatTimeLive(tiempoActual)}</strong>
              </div>
            )}
          </div>

          <div className="tarea-actions">
            <div>
              <input
                type="number"
                value={t.porcentaje || 0}
                disabled={!tareaIniciada || !puedeEditar(t)}
                onChange={(e) => handlePorcentajeChange(t._id, e.target.value)}
                min={0}
                max={100}
              /> %
            </div>

            <div className="tarea-buttons">
              <button
                onClick={() => handleIniciarTarea(t._id)}
                disabled={tareaIniciada || tareaEnCurso || !puedeEditar(t)}
              >
                Iniciar Tarea
              </button>
              <button
                onClick={() => handleFinalizarTarea(t._id)}
                disabled={!tareaIniciada || !puedeEditar(t)}
              >
                Finalizar Tarea
              </button>
              <button onClick={() => toggleDetalle(t._id)}>
                {detalleVisible[t._id] ? "Ocultar" : "Ver detalles"}
              </button>
              {!estaAsignado(t) && (
                <button onClick={() => handleTakeTask(t)} disabled={taking[t._id]}>
                  {taking[t._id] ? "..." : "Unirse"}
                </button>
              )}
            </div>
          </div>
        </div>

        {detalleVisible[t._id] && (
          <div className="tarea-detalle">
            <p><strong>Descripción:</strong> {t.descripcion}</p>
            <p>
              <strong>Enlaces / Recursos:</strong>{" "}
              {t.enlace ? <a href={t.enlace} target="_blank" rel="noopener noreferrer">{t.enlace}</a> : "—"}
            </p>
            <p>
              <strong>Fecha de finalización:</strong>{" "}
              {t.fechaFinalizacion ? new Date(t.fechaFinalizacion).toLocaleDateString() : "—"}
            </p>
          </div>
        )}
      </div>
    );
  };

  // ================================
  // Guardar y cargar reportes de sesión
  // ================================
  useEffect(() => {
    const guardados = localStorage.getItem("reportesSesion");
    if (guardados) setReportes(JSON.parse(guardados));
  }, []);

  useEffect(() => {
    if (reportes.length > 0) localStorage.setItem("reportesSesion", JSON.stringify(reportes));
  }, [reportes]);

  // ================================
  // Historial (solo tareas 100%)
  // ================================
  const tareasHistorial = [
    ...tareasPropias.filter((t) => t.estado === "Finalizada" && t.porcentaje === 100),
    ...tareasColaborador.filter((t) => t.estado === "Finalizada" && t.porcentaje === 100),
  ];

  return (
    <div className="tareas-container">
      <div className="tareas-botones">
        <button className={vista === "asignadas" ? "activo" : ""} onClick={() => setVista("asignadas")}>Tareas asignadas</button>
        <button className={vista === "tomadas" ? "activo" : ""} onClick={() => setVista("tomadas")}>Tareas tomadas</button>
        <button className={vista === "historial" ? "activo" : ""} onClick={() => setVista("historial")}>Historial de tareas</button>
      </div>

      {vista === "asignadas" && (
        <>
          <h2 className="titulo-propias">Tus tareas asignadas</h2>
          {loading ? <p>Cargando...</p> : tareasPropias.map(renderTarea)}
        </>
      )}

      {vista === "tomadas" && (
        <>
          <h2 className="titulo-colab">Tareas que tomaste</h2>
          {tareasColaborador.map(renderTarea)}
        </>
      )}

      {reportes.length > 0 && (
        <div className="reportes-panel">
          <h2>📌 Reportes de esta sesión</h2>
          <ul>{reportes.map((r, i) => <li key={i}>{r.texto}</li>)}</ul>
          <button onClick={generarReporte}>Generar Reporte</button>
        </div>
      )}

      {vista === "historial" && (
        <>
          <h2 className="titulo-historial">Historial de tareas</h2>
          {tareasHistorial.length === 0 ? <p>No tienes tareas finalizadas.</p> : tareasHistorial.map(renderTarea)}
        </>
      )}
    </div>
  );
}
