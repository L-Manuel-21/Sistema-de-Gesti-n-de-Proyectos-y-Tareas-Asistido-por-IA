// src/pages/Trabajador/TrabajadorPage.jsx
import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import axios from "axios";

// Componentes
import ConsultaTrabajadorIA from "./ConsultaTrabajadorIA";
import AsistenteIA from "./AsistenteIA";
import NotificacionesTrabajador from "./NotificacionesTrabajador";
import ListProyectosTrabajador from "./ListProyectosTrabajador";
import TareasPanel from "./TareasPanel";
import ReportesTrabajador from "./ReportesTrabajador";
import ToastNotificacion from "../../components/ToastNotificacion";

import "./TrabajadorPage.css";

export default function TrabajadorPage() {
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};
  const trabajadorId = usuario?._id ?? usuario?.id;

  const [seccion, setSeccion] = useState("listProyectos");
  const [socket, setSocket] = useState(null);
  const [toastData, setToastData] = useState(null);

  /* =========================
     CONEXIÓN SOCKET
  ========================== */
  useEffect(() => {
    if (!trabajadorId) return;

    const s = io("http://localhost:4000", {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
    });

    setSocket(s);

    s.on("connect", () => {
      console.log("🟢 Socket TRABAJADOR conectado:", s.id);
      s.emit("joinRoom", trabajadorId);
    });

    return () => s.disconnect();
  }, [trabajadorId]);

  /* =========================
     ESCUCHAR EVENTOS
  ========================== */
  useEffect(() => {
    if (!socket) return;

    const handleNuevaSolicitud = (data) => {
      if (data.estado === "pendiente") {
        setToastData(data);
      }
    };

    socket.on("nuevaSolicitud", handleNuevaSolicitud);

    return () => {
      socket.off("nuevaSolicitud", handleNuevaSolicitud);
    };
  }, [socket]);

  /* =========================
     ACEPTAR / RECHAZAR
  ========================== */
  const aceptarSolicitud = async () => {
    if (!toastData) return;

    try {
      await axios.put(
        `http://localhost:4000/api/solicitudes/aceptar/${toastData._id}`
      );

      socket.emit("solicitudRespuesta", {
        solicitudId: toastData._id,
        practicanteId: toastData.practicanteSolicitante._id,
        tareaId: toastData.tarea._id,
        tareaNombre: toastData.tarea.nombre,
        aprobado: true,
      });

      socket.emit("solicitudActualizada", { _id: toastData._id });
      setToastData(null);
    } catch (error) {
      console.error("❌ Error al aceptar:", error);
    }
  };

  const rechazarSolicitud = async () => {
    if (!toastData) return;

    try {
      await axios.put(
        `http://localhost:4000/api/solicitudes/rechazar/${toastData._id}`
      );

      socket.emit("solicitudRespuesta", {
        solicitudId: toastData._id,
        practicanteId: toastData.practicanteSolicitante._id,
        tareaId: toastData.tarea._id,
        tareaNombre: toastData.tarea.nombre,
        aprobado: false,
      });

      socket.emit("solicitudActualizada", { _id: toastData._id });
      setToastData(null);
    } catch (error) {
      console.error("❌ Error al rechazar:", error);
    }
  };

  /* =========================
     RENDER
  ========================== */
  return (
    <div className="trabajador-layout">
      {/* ========== SIDEBAR ========== */}
      <aside className="sidebar">
        <h2 className="sidebar-title">👷 Bienvenido {usuario.nombre}</h2>

        <button
          className={seccion === "listProyectos" ? "active" : ""}
          onClick={() => setSeccion("listProyectos")}
        >
          📁 Proyectos
        </button>

        <button
          className={seccion === "panelTareas" ? "active" : ""}
          onClick={() => setSeccion("panelTareas")}
        >
          📝 Panel de Tareas
        </button>

        <button
          className={seccion === "consultarIA" ? "active" : ""}
          onClick={() => setSeccion("consultarIA")}
        >
          💬 Chat Practicante
        </button>

        <button
          className={seccion === "asistenteIA" ? "active" : ""}
          onClick={() => setSeccion("asistenteIA")}
        >
          🤖 Asistente IA
        </button>

        <button
          className={seccion === "notificaciones" ? "active" : ""}
          onClick={() => setSeccion("notificaciones")}
        >
          🔔 Notificaciones
        </button>

        <button
          className={seccion === "reportes" ? "active" : ""}
          onClick={() => setSeccion("reportes")}
        >
          📄 Reportes
        </button>
      </aside>

      {/* ========== CONTENIDO ========== */}
      <main className="contenido">
        {seccion === "listProyectos" && (
          <ListProyectosTrabajador socket={socket} />
        )}

        {seccion === "panelTareas" && (
          <TareasPanel socket={socket} usuario={usuario} />
        )}

        {seccion === "consultarIA" && (
          <ConsultaTrabajadorIA socket={socket} />
        )}

        {seccion === "asistenteIA" && (
          <AsistenteIA trabajadorId={trabajadorId} />
        )}

        {seccion === "notificaciones" && (
          <NotificacionesTrabajador socket={socket} />
        )}

        {seccion === "reportes" && <ReportesTrabajador />}
      </main>

      {/* ========== TOAST GLOBAL ========== */}
      <ToastNotificacion
        data={toastData}
        onAceptar={aceptarSolicitud}
        onRechazar={rechazarSolicitud}
        onClose={() => setToastData(null)}
      />
    </div>
  );
}
