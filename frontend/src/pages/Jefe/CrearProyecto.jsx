import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./CrearProyecto.css";

export default function CrearProyecto() {
  const navigate = useNavigate();
  const location = useLocation();
  const proyectoEditar = location.state?.proyecto;

  const [trabajadores, setTrabajadores] = useState([]);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    objetivo: "",
    tipoProyecto: "Nuevo",
    fechaInicio: "",
    fechaEntrega: "",
    enlaceFigma: "",
    trabajadoresAsignados: []
  });

  useEffect(() => {
    API.get("/jefe/trabajadores")
      .then(res => setTrabajadores(res.data))
      .catch(err => console.error("Error cargando trabajadores", err));
  }, []);

  useEffect(() => {
    if (proyectoEditar) {
      setFormData({
        nombre: proyectoEditar.nombre,
        descripcion: proyectoEditar.descripcion,
        objetivo: proyectoEditar.objetivo,
        tipoProyecto: proyectoEditar.tipoProyecto,
        fechaInicio: proyectoEditar.fechaInicio.slice(0,10),
        fechaEntrega: proyectoEditar.fechaEntrega.slice(0,10),
        enlaceFigma: proyectoEditar.enlaceFigma || "",
        trabajadoresAsignados: proyectoEditar.trabajadoresAsignados.map(t => t._id)
      });
    }
  }, [proyectoEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const toggleTrabajador = (id) => {
    if (formData.trabajadoresAsignados.includes(id)) {
      setFormData({
        ...formData,
        trabajadoresAsignados: formData.trabajadoresAsignados.filter(t => t !== id)
      });
    } else {
      setFormData({
        ...formData,
        trabajadoresAsignados: [...formData.trabajadoresAsignados, id]
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (proyectoEditar) {
        await API.put(`/proyecto/proyecto/${proyectoEditar._id}`, formData);
        alert("Proyecto actualizado correctamente");
      } else {
        await API.post("/proyecto/crear-proyecto", formData);
        alert("Proyecto creado correctamente");
      }
      navigate("/jefe");
    } catch (err) {
      alert(err.response?.data?.msg || "Error al guardar proyecto");
    }
  };

  return (
    <div className="crear-proyecto-container">
      <h2>{proyectoEditar ? "Editar Proyecto" : "Crear Proyecto"}</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" name="nombre" placeholder="Nombre del proyecto" value={formData.nombre} onChange={handleChange} required />
        <input type="text" name="descripcion" placeholder="Descripción breve" value={formData.descripcion} onChange={handleChange} required />

        <label>Objetivo del proyecto:</label>
        <select name="objetivo" value={formData.objetivo} onChange={handleChange} required>
          <option value="">Seleccione un objetivo</option>
          <option value="WooCommerce">WooCommerce</option>
          <option value="Blogs y medios de contenido">Blogs y medios de contenido</option>
          <option value="Landing pages corporativas">Landing pages corporativas</option>
          <option value="Sitios educativos / cursos online (LMS)">Sitios educativos / cursos online (LMS)</option>
        </select>

        <select name="tipoProyecto" value={formData.tipoProyecto} onChange={handleChange}>
          <option value="Nuevo">Nuevo</option>
          <option value="Rediseño">Rediseño</option>
          <option value="Mantenimiento">Mantenimiento</option>
        </select>

        <input type="date" name="fechaInicio" value={formData.fechaInicio} onChange={handleChange} required />
        <input type="date" name="fechaEntrega" value={formData.fechaEntrega} onChange={handleChange} required />

        <input type="url" name="enlaceFigma" placeholder="Enlace Figma" value={formData.enlaceFigma} onChange={handleChange} />

        <label>Asignar Trabajadores:</label>
        <div className="checkbox-group">
          {trabajadores.map(t => (
            <div key={t._id}>
              <input
                type="checkbox"
                value={t._id}
                checked={formData.trabajadoresAsignados.includes(t._id)}
                onChange={() => toggleTrabajador(t._id)}
              />
              {t.nombre} {t.apellido}
            </div>
          ))}
        </div>

        <div className="button-group">
          <button type="submit">{proyectoEditar ? "Actualizar Proyecto" : "Crear Proyecto"}</button>
          {proyectoEditar && (
            <button type="button" onClick={() => navigate("/jefe")}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
