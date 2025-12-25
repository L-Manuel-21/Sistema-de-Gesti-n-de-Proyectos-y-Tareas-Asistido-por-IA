import { useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Limpiar cualquier usuario anterior
      localStorage.removeItem("usuario");

      // Llamada al backend
      const res = await API.post("/auth/login", { email, password });
      const usuario = res.data.usuario;

      if (!usuario) {
        throw new Error("Usuario o contraseña incorrecta");
      }

      // Guardar el usuario en localStorage
      localStorage.setItem("usuario", JSON.stringify(usuario));

      // Redirigir según rol, usando replace para limpiar historial
      switch (usuario.rol) {
        case "jefe":
          navigate("/jefe", { replace: true });
          break;
        case "trabajador":
          navigate("/trabajador", { replace: true });
          break;
        case "practicante":
          navigate("/practicante", { replace: true });
          break;
        default:
          navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Error en login:", err);
      setError(err.response?.data?.msg || err.message || "Error en login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-background">
      <div className="login-container">
        <h2>Iniciar Sesión</h2>
        <form onSubmit={handleLogin}>
          <div>
            <label>Correo:</label>
            <input
              type="email"
              placeholder="Correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Contraseña:</label>
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}
