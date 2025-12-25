import { useEffect, useState } from "react";
import API from "../../services/api";
import "./ReportesTareas.css";

export default function ReportesTareas({ usuario }) {
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReportes = async () => {
      try {
        if (!usuario || !usuario.id && !usuario._id) return;

        const usuarioId = usuario.id || usuario._id;
        const res = await API.get(`/reportes/practicante/${usuarioId}`);

        if (res.data.reportes && res.data.reportes.length > 0) {
          const todos = res.data.reportes.map((r) => ({
            texto: `FINAL [Área Desarrollo Web] (${new Date(r.fecha).toLocaleDateString()}):\n\n` +
              r.tareas.map(t => `* [${t.nombreTarea || t.nombre}] ${t.descripcion} [${t.porcentajeInicio || t.porcentaje}% - ${t.porcentajeFinal || t.porcentaje}%] ${t.tiempo}`).join("\n") +
              `\n\nTOTAL DE HORAS ${r.totalHoras}`,
            coordinadores: r.coordinadores,
            tareas: r.tareas,
            totalHoras: r.totalHoras
          }));
          setReportes(todos);
        }
      } catch (err) {
        console.error("❌ Error al cargar reportes:", err);
        setError("No se pudieron cargar los reportes.");
      } finally {
        setLoading(false);
      }
    };

    fetchReportes();
  }, [usuario]);

  if (loading) return <p>Cargando reportes...</p>;
  if (error) return <p>{error}</p>;
  if (!reportes.length) return <p>No tienes reportes aún.</p>;

  return (
    <div className="reportes-container">
      <h2>📊 Todos tus reportes</h2>
      {reportes.map((r, i) => (
        <div key={i} className="reporte-final">
          <pre>{r.texto}</pre>
          <p><strong>Coordinador(es):</strong> {r.coordinadores}</p>
          <p><strong>Total de horas:</strong> {r.totalHoras}</p>
        </div>
      ))}
    </div>
  );
}
