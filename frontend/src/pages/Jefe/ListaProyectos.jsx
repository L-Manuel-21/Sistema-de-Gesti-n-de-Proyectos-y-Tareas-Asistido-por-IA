import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./ListaProyectos.css";

export default function ListaProyectos() {
  const [proyectos, setProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getEstado = (porcentaje) => {
    if (porcentaje === 0) return "En desarrollo";
    if (porcentaje > 0 && porcentaje < 100) return "En prueba";
    return "Finalizado";
  };

  const cargarProyectos = async () => {
    try {
      const res = await API.get("/proyecto/proyectos");
      setProyectos(res.data);
    } catch (err) {
      console.error("Error cargando proyectos", err);
      alert("No se pudieron cargar los proyectos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProyectos();
  }, []);

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que quieres eliminar este proyecto?")) return;
    try {
      await API.delete(`/proyecto/proyecto/${id}`);
      setProyectos(proyectos.filter(p => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.msg || "Error al eliminar proyecto");
    }
  };

  const handleEditar = (proyecto) => {
    navigate("/jefe/crear-proyecto", { state: { proyecto } });
  };

  if (loading) return <p>Cargando proyectos...</p>;
  if (proyectos.length === 0) return <p>No hay proyectos registrados.</p>;

  return (
    <div className="lista-proyectos-container">
      <h2>Proyectos</h2>

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Objetivo</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Porcentaje</th>
            <th>Fecha Inicio</th>
            <th>Entrega Estimada</th>
            <th>Trabajadores</th>
            <th>Enlace Figma</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {proyectos.map((p) => (
            <tr key={p._id}>
              <td>{p.nombre}</td>
              <td>{p.objetivo}</td>
              <td>{p.tipoProyecto}</td>
              <td>{getEstado(p.porcentaje)}</td>
              <td>{p.porcentaje ?? 0}%</td>
              <td>{new Date(p.fechaInicio).toLocaleDateString()}</td>
              <td>{new Date(p.fechaEntrega).toLocaleDateString()}</td>
              <td>{p.trabajadoresAsignados.map(t => `${t.nombre} ${t.apellido}`).join(", ")}</td>
              <td>
                {p.enlaceFigma ? (
                  <a href={p.enlaceFigma} target="_blank" rel="noopener noreferrer">Ver Figma</a>
                ) : "-"}
              </td>
              <td>
                <button onClick={() => handleEditar(p)}>Editar</button>
                <button onClick={() => handleEliminar(p._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
