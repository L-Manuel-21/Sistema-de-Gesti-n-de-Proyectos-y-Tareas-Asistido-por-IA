import { useState, useEffect } from "react";
import API from "../../services/api";
import "./ListProyectosTrabajador.css";

export default function ListProyectosTrabajador() {
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};
  const usuarioId = usuario._id || usuario.id;

  const [proyectos, setProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detalleVisible, setDetalleVisible] = useState({});
  const [tiempoProyectos, setTiempoProyectos] = useState({});
  const [proyectoEnCurso, setProyectoEnCurso] = useState(null);
  const [reportes, setReportes] = useState([]);

  /* =========================
     CARGAR PROYECTOS
  ========================== */
  useEffect(() => {
    const fetchProyectos = async () => {
      try {
        const res = await API.get(`/proyecto/proyectos/trabajador/${usuarioId}`);
        setProyectos(res.data);
      } catch (err) {
        console.error("❌ Error al cargar proyectos:", err);
      } finally {
        setLoading(false);
      }
    };

    if (usuarioId) fetchProyectos();
  }, [usuarioId]);

  const toggleDetalle = (id) => {
    setDetalleVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /* =========================
     PORCENTAJE
  ========================== */
  const handlePorcentajeChange = async (proyectoId, nuevoPorcentaje) => {
    const porcentaje = Math.min(Math.max(Number(nuevoPorcentaje), 0), 100);
    try {
      const res = await API.put(`/proyecto/proyecto/${proyectoId}/porcentaje`, { porcentaje });
      setProyectos((prev) =>
        prev.map((p) =>
          p._id === proyectoId
            ? { ...p, porcentaje: res.data.porcentaje, estado: res.data.estado }
            : p
        )
      );
    } catch {
      alert("No se pudo actualizar el porcentaje.");
    }
  };

  /* =========================
     TIEMPOS
  ========================== */
  const iniciarProyecto = (id) => {
    if (proyectoEnCurso) return alert("Finaliza el proyecto actual primero.");

    const proyecto = proyectos.find((p) => p._id === id);
    setTiempoProyectos((prev) => ({ ...prev, [id]: Date.now() }));
    setProyectoEnCurso(id);

    setProyectos((prev) =>
      prev.map((p) =>
        p._id === id ? { ...p, porcentajeInicio: p.porcentaje ?? 0 } : p
      )
    );
  };

  const finalizarProyecto = async (id) => {
    const start = tiempoProyectos[id];
    if (!start) return alert("Debes iniciar el proyecto.");

    const proyecto = proyectos.find((p) => p._id === id);
    const tiempoSegundos = Math.floor((Date.now() - start) / 1000);

    let horas = Math.floor(tiempoSegundos / 3600);
    let minutos = Math.floor((tiempoSegundos % 3600) / 60);
    if (horas === 0 && minutos === 0 && tiempoSegundos > 0) minutos = 1;

    // Guardar en sesión
    setReportes((prev) => [
      ...prev,
      {
        nombreProyecto: proyecto.nombre,
        descripcion: proyecto.descripcion ?? "Descripción del proyecto",
        porcentajeInicio: proyecto.porcentajeInicio ?? 0,
        porcentajeFinal: proyecto.porcentaje ?? 0,
        tiempo: `${horas}h ${minutos}m`,
      },
    ]);

    setTiempoProyectos((prev) => ({ ...prev, [id]: null }));
    setProyectoEnCurso(null);
  };

  /* =========================
     FORMATO TIEMPO
  ========================== */
  const formatearTiempo = (horas, minutos) => {
    const h = Number.isFinite(horas) ? horas : 0;
    const m = Number.isFinite(minutos) ? minutos : 0;
    return `${h}:${m.toString().padStart(2, "0")} H`;
  };

  const tiempoEnCurso = (id) => {
    const start = tiempoProyectos[id];
    if (!start) return { horas: 0, minutos: 0 };
    const tiempoSegundos = Math.floor((Date.now() - start) / 1000);
    let horas = Math.floor(tiempoSegundos / 3600);
    let minutos = Math.floor((tiempoSegundos % 3600) / 60);
    if (horas === 0 && minutos === 0 && tiempoSegundos > 0) minutos = 1;
    return { horas, minutos };
  };

  useEffect(() => {
    const interval = setInterval(() => setTiempoProyectos((prev) => ({ ...prev })), 1000);
    return () => clearInterval(interval);
  }, []);

  /* =========================
     TOTAL DE HORAS
  ========================== */
  const calcularTotalHoras = () => {
    let totalMinutos = 0;
    reportes.forEach((r) => {
      const [h, m] = r.tiempo.split("h ").map(Number);
      totalMinutos += h * 60 + m;
    });
    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;
    return formatearTiempo(horas, minutos);
  };

  /* =========================
     GENERAR REPORTE
  ========================== */
  const generarReporte = async () => {
    if (reportes.length === 0) return alert("No hay proyectos para reportar.");
    try {
      await API.post("/reportes-proyecto", {
        usuarioId,
        proyectos: reportes,
        totalHoras: calcularTotalHoras(),
      });
      alert("✅ Reporte generado");
      setReportes([]);
    } catch {
      alert("No se pudo guardar el reporte.");
    }
  };

  if (loading) return <p>Cargando proyectos...</p>;

  return (
    <div className="proyectos-trabajador-container">
      {proyectos.map((p) => {
        const iniciado = !!tiempoProyectos[p._id];
        const tiempo = iniciado ? tiempoEnCurso(p._id) : { horas: 0, minutos: 0 };

        return (
          <div key={p._id} className="proyecto-card">
            <div className="proyecto-header">
              <strong>{p.nombre}</strong> — <em>{p.estado}</em>
            </div>

            <div className="acciones">
              <input
                type="number"
                value={p.porcentaje ?? 0}
                disabled={!iniciado}
                onChange={(e) => handlePorcentajeChange(p._id, e.target.value)}
              />%
              <button onClick={() => iniciarProyecto(p._id)} disabled={iniciado || proyectoEnCurso}>
                Iniciar
              </button>
              <button onClick={() => finalizarProyecto(p._id)} disabled={!iniciado}>
                Finalizar
              </button>
              <button onClick={() => toggleDetalle(p._id)}>
                {detalleVisible[p._id] ? "Ocultar detalles" : "Ver detalles"}
              </button>
            </div>

            {detalleVisible[p._id] && (
              <div className="detalle-proyecto">
                <p><strong>Objetivo:</strong> {p.objetivo}</p>
                <p><strong>Tipo:</strong> {p.tipoProyecto}</p>
                <p><strong>Fecha Inicio:</strong> {new Date(p.fechaInicio).toLocaleDateString()}</p>
                <p><strong>Entrega Estimada:</strong> {new Date(p.fechaEntrega).toLocaleDateString()}</p>
                <p><strong>Trabajadores:</strong> {p.trabajadoresAsignados.map(t => `${t.nombre} ${t.apellido}`).join(", ")}</p>
                <p>
                  <strong>Enlace Figma:</strong> {p.enlaceFigma ? (
                    <a href={p.enlaceFigma} target="_blank" rel="noopener noreferrer">Ver Figma</a>
                  ) : "-"}
                </p>
                <p>{p.descripcion}</p>
              </div>
            )}

            <p>Tiempo trabajado: {formatearTiempo(tiempo.horas, tiempo.minutos)}</p>
          </div>
        );
      })}

      {reportes.length > 0 && (
        <div className="reportes-panel">
          <h3>
            FINAL [Área Desarrollo Web] ({new Date().toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}):
          </h3>

          <ul>
            {reportes.map((r, i) => (
              <li key={i}>
                * [ Proyecto ] {r.nombreProyecto} [{r.porcentajeInicio}% → {r.porcentajeFinal}%] – {r.tiempo}
              </li>
            ))}
          </ul>

          <strong>TOTAL DE HORAS: {calcularTotalHoras()}</strong>
          <p>{usuario.nombre}</p>

          <button onClick={generarReporte}>Guardar reporte</button>
        </div>
      )}
    </div>
  );
}
