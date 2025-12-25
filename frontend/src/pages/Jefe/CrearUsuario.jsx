import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./CrearUsuario.css";

const FORTALEZAS_DISPONIBLES = [
  "Investigación",
  "Diseño UI/UX",
  "HTML / CSS",
  "JavaScript",
  "React",
  "Node.js / Backend",
  "Comunicación",
  "Trabajo en equipo",
  "Resolución de problemas",
];

export default function CrearUsuario() {
  const navigate = useNavigate();
  const location = useLocation();
  const usuarioEditar = location.state?.usuario || null;

  const [tipoUsuario, setTipoUsuario] = useState(
    usuarioEditar ? usuarioEditar.rol : "trabajador"
  );

  const [trabajadores, setTrabajadores] = useState([]);

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    telefono: "",
    rolTrabajo: "",
    fortalezas: [],
    trabajadorVinculado: "",
  });

  // 🔹 Cargar trabajadores para vincular practicante
  useEffect(() => {
    if (tipoUsuario === "practicante") {
      API.get("/jefe/trabajadores")
        .then((res) => setTrabajadores(res.data))
        .catch((err) => console.error(err));
    }
  }, [tipoUsuario]);

  // 🔹 Cargar datos si es edición
  useEffect(() => {
    if (usuarioEditar) {
      setFormData({
        nombre: usuarioEditar.nombre || "",
        apellido: usuarioEditar.apellido || "",
        email: usuarioEditar.email || "",
        password: "",
        telefono: usuarioEditar.telefono || "",
        rolTrabajo: usuarioEditar.rolTrabajo || "",
        fortalezas: usuarioEditar.fortalezas || [],
        trabajadorVinculado: usuarioEditar.trabajadorVinculado?._id || "",
      });
      setTipoUsuario(usuarioEditar.rol);
    }
  }, [usuarioEditar]);

  // 🔹 Inputs normales
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 🔹 Checkboxes de fortalezas
  const handleFortalezaChange = (fortaleza) => {
    setFormData((prev) => {
      const existe = prev.fortalezas.includes(fortaleza);
      return {
        ...prev,
        fortalezas: existe
          ? prev.fortalezas.filter((f) => f !== fortaleza)
          : [...prev.fortalezas, fortaleza],
      };
    });
  };

  // 🔹 Guardar
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (usuarioEditar) {
        const endpoint =
          tipoUsuario === "trabajador"
            ? `/jefe/usuario/trabajador/${usuarioEditar._id}`
            : `/jefe/usuario/practicante/${usuarioEditar._id}`;

        await API.put(endpoint, formData);
        alert("Usuario actualizado correctamente");
      } else {
        const endpoint =
          tipoUsuario === "trabajador"
            ? "/jefe/crear-trabajador"
            : "/jefe/crear-practicante";

        await API.post(endpoint, formData);
        alert("Usuario creado correctamente");
      }

      navigate("/jefe");
    } catch (err) {
      alert(err.response?.data?.msg || "Error al guardar usuario");
    }
  };

  return (
    <div className="crear-usuario-container">
      <h2>{usuarioEditar ? "Editar Usuario" : "Crear Usuario"}</h2>

      <label>Tipo de usuario</label>
      <select
        value={tipoUsuario}
        onChange={(e) => setTipoUsuario(e.target.value)}
        disabled={!!usuarioEditar}
      >
        <option value="trabajador">Trabajador</option>
        <option value="practicante">Practicante</option>
      </select>

      <form onSubmit={handleSubmit}>
        <input name="nombre" placeholder="Nombre" value={formData.nombre} onChange={handleChange} required />
        <input name="apellido" placeholder="Apellido" value={formData.apellido} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Correo" value={formData.email} onChange={handleChange} required />
        <input
          type="password"
          name="password"
          placeholder="Contraseña"
          value={formData.password}
          onChange={handleChange}
          required={!usuarioEditar}
        />
        <input name="telefono" placeholder="Teléfono" value={formData.telefono} onChange={handleChange} required />

        {/* 🔹 TRABAJADOR */}
        {tipoUsuario === "trabajador" && (
          <select name="rolTrabajo" value={formData.rolTrabajo} onChange={handleChange} required>
            <option value="">Rol de trabajo</option>
            <option value="backend">Backend</option>
            <option value="frontend">Frontend</option>
          </select>
        )}

        {/* 🔹 PRACTICANTE */}
        {tipoUsuario === "practicante" && (
          <>
            <select
              name="trabajadorVinculado"
              value={formData.trabajadorVinculado}
              onChange={handleChange}
              required
            >
              <option value="">Vincular a trabajador</option>
              {trabajadores.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.nombre} {t.apellido}
                </option>
              ))}
            </select>

            <div className="fortalezas-box">
              <p className="fortalezas-title">Fortalezas del practicante</p>

              <div className="checkbox-group">
                {FORTALEZAS_DISPONIBLES.map((f) => (
                  <div key={f} onClick={() => handleFortalezaChange(f)}>
                    <input
                      type="checkbox"
                      checked={formData.fortalezas.includes(f)}
                      readOnly
                    />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <button type="submit">
          {usuarioEditar ? "Actualizar" : "Crear"}
        </button>
      </form>
    </div>
  );
}
