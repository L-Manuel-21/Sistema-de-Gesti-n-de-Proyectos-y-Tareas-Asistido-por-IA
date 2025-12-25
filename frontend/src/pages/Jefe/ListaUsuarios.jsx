import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./ListaUsuarios.css";

export default function ListaUsuarios() {
  const [trabajadores, setTrabajadores] = useState([]);
  const [practicantes, setPracticantes] = useState([]);
  const navigate = useNavigate();

  const cargarUsuarios = async () => {
    try {
      const trabajadoresRes = await API.get("/jefe/listar-trabajadores");
      setTrabajadores(trabajadoresRes.data);

      const practicantesRes = await API.get("/jefe/listar-practicantes");
      setPracticantes(practicantesRes.data);
    } catch (err) {
      console.error("Error cargando usuarios:", err);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleEditar = (usuario, tipo) => {
    navigate("/jefe/crear-usuario", { state: { usuario, tipoUsuario: tipo } });
  };

  const handleEliminar = async (id, tipo) => {
    if (!window.confirm("¿Seguro que quieres eliminar este usuario?")) return;
    try {
      await API.delete(`/jefe/usuario/${tipo}/${id}`);
      cargarUsuarios();
    } catch (err) {
      alert(err.response?.data?.msg || "Error al eliminar usuario");
    }
  };

  return (
    <div className="lista-usuarios-container">
      <h3>Trabajadores</h3>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Rol Trabajo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {trabajadores.map((t) => (
            <tr key={t._id}>
              <td>{t.nombre}</td>
              <td>{t.apellido}</td>
              <td>{t.email}</td>
              <td>{t.telefono}</td>
              <td>{t.rolTrabajo}</td>
              <td>
                <button onClick={() => handleEditar(t, "trabajador")}>Editar</button>
                <button onClick={() => handleEliminar(t._id, "trabajador")}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Practicantes</h3>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Fortalezas</th>
            <th>Trabajador Vinculado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {practicantes.map((p) => (
            <tr key={p._id}>
              <td>{p.nombre}</td>
              <td>{p.apellido}</td>
              <td>{p.email}</td>
              <td>{p.telefono}</td>
              <td>{p.fortalezas}</td>
              <td>
                {p.trabajadorVinculado
                  ? `${p.trabajadorVinculado.nombre} ${p.trabajadorVinculado.apellido}`
                  : "-"}
              </td>
              <td>
                <button onClick={() => handleEditar(p, "practicante")}>Editar</button>
                <button onClick={() => handleEliminar(p._id, "practicante")}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
