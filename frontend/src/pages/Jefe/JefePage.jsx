import { useEffect } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import "./JefePage.css";

export default function JefePage() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  // Redirigir al login si no hay usuario
  useEffect(() => {
    if (!usuario) {
      navigate("/login", { replace: true });
    }
  }, [usuario, navigate]);

  const handleCerrarSesion = () => {
    localStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };

  return (
    <div className="jefe-container">
      {/* Sidebar */}
      <div className="jefe-sidebar">
        <h3>Bienvenido, {usuario?.nombre}</h3>

        {/* Sección Usuarios */}
        <h4>Usuarios</h4>
        <Link to="/jefe/crear-usuario">
          <button>Crear Usuario</button>
        </Link>
        <Link to="/jefe/listar-usuarios">
          <button>Lista de Usuarios</button>
        </Link>

        <hr />

        {/* Sección Proyectos */}
        <h4>Proyectos</h4>
        <Link to="/jefe/crear-proyecto">
          <button>Crear Proyecto</button>
        </Link>
        <Link to="/jefe/proyectos">
          <button>Lista de Proyectos</button>
        </Link>

        <hr />

        {/* Sección Consultas IA */}
        <h4>Consultas IA</h4>
        <Link to="/jefe/consultas-ia">
          <button>Ir a Consultas IA</button>
        </Link>

        <hr />

        {/* Botón Cerrar sesión */}
        <button
          onClick={handleCerrarSesion}
          style={{
            width: "100%",
            marginTop: "10px",
            backgroundColor: "#e11d48",
            color: "#fff",
            border: "none",
            padding: "8px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Cerrar sesión
        </button>
      </div>

      {/* Contenido principal */}
      <div className="jefe-content">
        <Outlet />
      </div>
    </div>
  );
}
