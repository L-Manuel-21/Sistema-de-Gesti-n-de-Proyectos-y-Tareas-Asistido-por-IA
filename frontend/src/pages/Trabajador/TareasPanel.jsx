import { useState, useEffect } from "react";
import API from "../../services/api";
import "./TareasPanel.css";

export default function TareasPanel() {
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};

  const [tareas, setTareas] = useState([]);
  const [practicantes, setPracticantes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editando, setEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [modalTarea, setModalTarea] = useState(null);

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    prioridad: "Media",
    fechaFinalizacion: "",
    enlace: "",
    practicanteAsignado: "",
    estado: "Pendiente",
  });

  useEffect(() => {
    // ✅ Traer solo practicantes vinculados al trabajador logueado
    const fetchPracticantes = async () => {
      try {
        const trabajadorId = usuario._id || usuario.id;
        const res = await API.get(`/tareas/listar-practicantes/${trabajadorId}`);
        setPracticantes(res.data);
      } catch (err) {
        console.error("Error al cargar practicantes:", err);
      }
    };

    fetchPracticantes();
    fetchTareas();
  }, []);

  const fetchTareas = async () => {
    try {
      const res = await API.get("/tareas");
      const usuarioId = usuario._id || usuario.id;

      const filtradas = res.data.filter(
        (t) => t.creadoPor?._id === usuarioId
      );

      setTareas(filtradas);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const dataEnviar = { ...formData, creadoPor: usuario._id || usuario.id };

      if (editando) {
        await API.put(`/tareas/${editando}`, dataEnviar);
        alert("Tarea actualizada correctamente");
      } else {
        await API.post("/tareas/crear", dataEnviar);
        alert("Tarea creada correctamente");
      }

      limpiarFormulario();
      fetchTareas();
      setMostrarFormulario(false);
    } catch (err) {
      console.error(err);
      alert("Error al guardar tarea");
    }
  };

  const handleEditar = (t) => {
    setEditando(t._id);
    setMostrarFormulario(true);

    setFormData({
      nombre: t.nombre,
      descripcion: t.descripcion,
      prioridad: t.prioridad,
      fechaFinalizacion: t.fechaFinalizacion?.slice(0, 10) || "",
      enlace: t.enlace || "",
      practicanteAsignado: t.practicanteAsignado?._id || "",
      estado: t.estado || "Pendiente",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta tarea?")) return;

    try {
      await API.delete(`/tareas/${id}`);
      alert("Tarea eliminada correctamente");
      fetchTareas();
    } catch (err) {
      console.error(err);
      alert("Error al eliminar tarea");
    }
  };

  const limpiarFormulario = () => {
    setEditando(null);
    setFormData({
      nombre: "",
      descripcion: "",
      prioridad: "Media",
      fechaFinalizacion: "",
      enlace: "",
      practicanteAsignado: "",
      estado: "Pendiente",
    });
  };

  return (
    <div className="tareas-panel-container">

      <button
        className="btn-toggle-form"
        onClick={() => setMostrarFormulario(!mostrarFormulario)}
      >
        {mostrarFormulario ? "Ocultar formulario" : "➕ Crear tarea"}
      </button>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <>
          <h2>{editando ? "Editar Tarea" : "Crear Nueva Tarea"}</h2>

          <form className="tareas-form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="nombre"
              placeholder="Nombre de la tarea"
              value={formData.nombre}
              onChange={handleChange}
              required
            />

            <textarea
              name="descripcion"
              placeholder="Descripción"
              value={formData.descripcion}
              onChange={handleChange}
              required
            />

            <select name="prioridad" value={formData.prioridad} onChange={handleChange}>
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
            </select>

            <input
              type="date"
              name="fechaFinalizacion"
              value={formData.fechaFinalizacion}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="enlace"
              placeholder="Enlace a recurso"
              value={formData.enlace}
              onChange={handleChange}
            />

            <select
              name="practicanteAsignado"
              value={formData.practicanteAsignado}
              onChange={handleChange}
              required
            >
              <option value="">Seleccionar practicante</option>
              {practicantes.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>

            <div className="form-buttons">
              <button type="submit">{editando ? "Actualizar" : "Crear"}</button>
              <button
                type="button"
                className="cancelar"
                onClick={() => {
                  limpiarFormulario();
                  setMostrarFormulario(false);
                }}
              >
                Cancelar
              </button>
            </div>
          </form>
        </>
      )}

      <h2 style={{ marginTop: "40px" }}>Mis Tareas</h2>

      {/* TABLA */}
      {loading ? (
        <p>Cargando tareas...</p>
      ) : tareas.length === 0 ? (
        <p>No tienes tareas creadas.</p>
      ) : (
        <table className="tareas-tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Practicante</th>
              <th>Colaboradores</th>
              <th>Finalización</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {tareas.map((t) => (
              <tr key={t._id}>
                <td>{t.nombre}</td>

                <td>
                  {t.practicanteAsignado
                    ? `${t.practicanteAsignado.nombre} ${t.practicanteAsignado.apellido}`
                    : "—"}
                </td>

                <td>
                  {t.colaboradores?.length > 0
                    ? t.colaboradores
                        .map((c) => `${c.nombre} ${c.apellido}`)
                        .join(", ")
                    : "—"}
                </td>

                <td>
                  {t.fechaFinalizacion
                    ? new Date(t.fechaFinalizacion).toLocaleDateString()
                    : "-"}
                </td>

                <td>{t.estado}</td>

                <td className="acciones">
                  <button onClick={() => setModalTarea(t)}>Detalles</button>
                  <button onClick={() => handleEditar(t)}>Editar</button>
                  <button onClick={() => handleEliminar(t._id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* MODAL DETALLES */}
      {modalTarea && (
        <div className="modal-overlay" onClick={() => setModalTarea(null)}>
          <div className="modal-detalles" onClick={(e) => e.stopPropagation()}>
            <h3>Detalles de la tarea</h3>

            <p><strong>Nombre:</strong> {modalTarea.nombre}</p>
            <p><strong>Descripción:</strong> {modalTarea.descripcion}</p>
            <p><strong>Prioridad:</strong> {modalTarea.prioridad}</p>

            <p>
              <strong>Practicante:</strong>{" "}
              {modalTarea.practicanteAsignado
                ? `${modalTarea.practicanteAsignado.nombre} ${modalTarea.practicanteAsignado.apellido}`
                : "—"}
            </p>

            <p>
              <strong>Colaboradores:</strong>{" "}
              {modalTarea.colaboradores?.length > 0
                ? modalTarea.colaboradores.map(
                    (c) => `${c.nombre} ${c.apellido}`
                  ).join(", ")
                : "—"}
            </p>

            <p><strong>Enlace:</strong> {modalTarea.enlace || "—"}</p>
            <p><strong>Estado:</strong> {modalTarea.estado}</p>

            <p>
              <strong>Asignación:</strong>{" "}
              {modalTarea.fechaAsignacion
                ? new Date(modalTarea.fechaAsignacion).toLocaleDateString()
                : "—"}
            </p>

            <p>
              <strong>Finalización:</strong>{" "}
              {modalTarea.fechaFinalizacion
                ? new Date(modalTarea.fechaFinalizacion).toLocaleDateString()
                : "—"}
            </p>

            <button onClick={() => setModalTarea(null)} className="cerrar-modal">
              Cerrar
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
