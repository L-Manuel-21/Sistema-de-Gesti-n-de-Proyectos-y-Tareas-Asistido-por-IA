// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/Login/LoginPage";

// Jefe
import JefePage from "./pages/Jefe/JefePage";
import ListaUsuarios from "./pages/Jefe/ListaUsuarios";
import CrearUsuario from "./pages/Jefe/CrearUsuario";
import ListaProyectos from "./pages/Jefe/ListaProyectos";
import CrearProyecto from "./pages/Jefe/CrearProyecto";
import ConsultaJefeIA from "./pages/Jefe/ConsultaJefeIA";
import DashboardJefe from "./pages/Jefe/DashboardJefe";
import ReportesJefe from "./pages/Jefe/ReportesJefe";

// Trabajador
import TrabajadorPage from "./pages/Trabajador/TrabajadorPage";
import TareasPanel from "./pages/Trabajador/TareasPanel";
import ConsultaTrabajadorIA from "./pages/Trabajador/ConsultaTrabajadorIA";
import NotificacionesTrabajador from "./pages/Trabajador/NotificacionesTrabajador";

// Practicante
import PracticantePage from "./pages/Practicante/PracticantePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirigir / a /login */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* Layout del Jefe */}
        <Route path="/jefe" element={<JefePage />}>

          {/* 👇 INICIO POR DEFECTO */}
          <Route index element={<Navigate to="proyectos" replace />} />

          <Route path="dashboard" element={<DashboardJefe />} />
          <Route path="crear-usuario" element={<CrearUsuario />} />
          <Route path="listar-usuarios" element={<ListaUsuarios />} />
          <Route path="crear-proyecto" element={<CrearProyecto />} />
          <Route path="proyectos" element={<ListaProyectos />} />
          <Route path="reportes" element={<ReportesJefe />} />
          <Route path="consultas-ia" element={<ConsultaJefeIA />} />
        </Route>


        {/* Layout del Trabajador */}
        <Route path="/trabajador" element={<TrabajadorPage />}>
          <Route path="tareas" element={<TareasPanel />} />
          <Route path="consultas-ia" element={<ConsultaTrabajadorIA />} />
          <Route path="notificaciones" element={<NotificacionesTrabajador />} />
        </Route>

        {/* Practicante */}
        <Route path="/practicante" element={<PracticantePage />} />
      </Routes>
    </BrowserRouter>
  );
}
