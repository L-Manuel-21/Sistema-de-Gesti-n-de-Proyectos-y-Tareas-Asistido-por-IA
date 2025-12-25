// src/pages/Trabajador/ReportesTrabajador.jsx
import { useState, useEffect } from "react";
import API from "../../services/api";
import "./ReportesTrabajador.css";

export default function ReportesTrabajador() {
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};
  const usuarioId = usuario._id || usuario.id;

  const [reportesGuardados, setReportesGuardados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mostrarTodos, setMostrarTodos] = useState(false);

  /* =========================
     CARGAR REPORTES GUARDADOS
  ========================== */
  const cargarReportesGuardados = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/reportes-proyecto/trabajador/${usuarioId}`);
      // Ordenar por fecha descendente (más reciente primero)
      const reportesOrdenados = (res.data || []).sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
      );
      setReportesGuardados(reportesOrdenados);
    } catch (err) {
      console.error("❌ Error cargando reportes:", err);
      setError("No se pudieron cargar los reportes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (usuarioId) cargarReportesGuardados();
  }, [usuarioId]);

  /* =========================
     FORMATEAR TIEMPO
  ========================== */
  const formatearTiempo = (horas, minutos) => {
    const h = Number.isFinite(horas) ? horas : 0;
    const m = Number.isFinite(minutos) ? minutos : 0;
    return `${h}:${m.toString().padStart(2, "0")} H`;
  };

  /* =========================
     RENDER
  ========================== */
  if (loading) return <p className="loading">Cargando reportes...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!reportesGuardados.length) return <p className="no-reportes">No hay reportes disponibles.</p>;

  const primerReporte = reportesGuardados[0];
  const reportesRestantes = reportesGuardados.slice(1);

  return (
    <div className="reportes-container">
      <h3 className="titulo-principal">✅ Reportes del trabajador</h3>

      {/* ================= REPORTE MÁS RECIENTE ================= */}
      {primerReporte && (
        <div className="reporte-card">
          <div className="reporte-header">
            <h4>
              FINAL [Área Desarrollo Web] (
              {new Date(primerReporte.fecha).toLocaleDateString("es-PE", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
              )
            </h4>
            <p className="trabajador">👤 {primerReporte.trabajador}</p>
          </div>

          <ul className="proyectos-lista">
            {primerReporte.proyectos.map((p, i) => (
              <li key={i} className="proyecto-item">
                <strong>{p.nombreProyecto}</strong> [{p.porcentajeInicio}% → {p.porcentajeFinal}%] – <span className="tiempo">{p.tiempo || "0m"}</span>
              </li>
            ))}
          </ul>

          <div className="total-horas">
            <strong>Total de horas:</strong> {primerReporte.totalHoras}
          </div>
        </div>
      )}

      {/* ================= BOTÓN PARA VER ANTERIORES ================= */}
      {reportesRestantes.length > 0 && (
        <div style={{ textAlign: "center", marginTop: "12px" }}>
          <button
            className="btn-ver-anteriores"
            onClick={() => setMostrarTodos(!mostrarTodos)}
          >
            {mostrarTodos ? "Ocultar reportes anteriores" : `Ver ${reportesRestantes.length} reportes anteriores`}
          </button>
        </div>
      )}

      {/* ================= REPORTES ANTERIORES ================= */}
      {mostrarTodos &&
        reportesRestantes.map((rep) => (
          <div key={rep._id} className="reporte-card reporte-anterior">
            <div className="reporte-header">
              <h4>
                FINAL [Área Desarrollo Web] (
                {new Date(rep.fecha).toLocaleDateString("es-PE", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
                )
              </h4>
              <p className="trabajador">👤 {rep.trabajador}</p>
            </div>

            <ul className="proyectos-lista">
              {rep.proyectos.map((p, i) => (
                <li key={i} className="proyecto-item">
                  <strong>{p.nombreProyecto}</strong> [{p.porcentajeInicio}% → {p.porcentajeFinal}%] – <span className="tiempo">{p.tiempo || "0m"}</span>
                </li>
              ))}
            </ul>

            <div className="total-horas">
              <strong>Total de horas:</strong> {rep.totalHoras}
            </div>
          </div>
        ))}
    </div>
  );
}
