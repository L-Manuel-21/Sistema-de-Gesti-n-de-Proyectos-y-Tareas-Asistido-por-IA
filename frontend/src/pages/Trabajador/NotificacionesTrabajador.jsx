// src/pages/Trabajador/NotificacionesTrabajador.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import "./NotificacionesTrabajador.css";

export default function NotificacionesTrabajador({ socket }) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const trabajadorId = usuario?._id ?? usuario?.id;

  const [solicitudes, setSolicitudes] = useState([]);

  useEffect(() => {
    if (!trabajadorId) return;

    const cargarPendientes = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4000/api/solicitudes/trabajador/${trabajadorId}`
        );

        if (res.data.ok) {
          setSolicitudes(res.data.solicitudes.filter((s) => s.estado === "pendiente"));
        }
      } catch (error) {
        console.error("❌ Error cargando solicitudes:", error);
      }
    };

    cargarPendientes();
  }, [trabajadorId]);

  useEffect(() => {
    if (!socket) return;

    const handleNuevaSolicitud = (data) => {
      if (data.estado !== "pendiente") return;

      setSolicitudes((prev) => {
        if (prev.some((s) => s._id === data._id)) return prev;
        return [...prev, data];
      });
    };

    const handleSolicitudActualizada = (data) => {
      setSolicitudes((prev) => prev.filter((s) => s._id !== data._id));
    };

    socket.on("nuevaSolicitud", handleNuevaSolicitud);
    socket.on("solicitudActualizada", handleSolicitudActualizada);

    return () => {
      socket.off("nuevaSolicitud", handleNuevaSolicitud);
      socket.off("solicitudActualizada", handleSolicitudActualizada);
    };
  }, [socket]);

  const aceptarSolicitud = async (s) => {
    try {
      await axios.put(`http://localhost:4000/api/solicitudes/aceptar/${s._id}`);

      socket.emit("solicitudRespuesta", {
        solicitudId: s._id,
        practicanteId: s.practicanteSolicitante._id,
        tareaId: s.tarea._id,
        tareaNombre: s.tarea?.nombre,
        aprobado: true,
      });

      setSolicitudes((prev) => prev.filter((item) => item._id !== s._id));
    } catch (error) {
      console.error("❌ Error al aceptar:", error);
    }
  };

  const rechazarSolicitud = async (s) => {
    try {
      await axios.put(`http://localhost:4000/api/solicitudes/rechazar/${s._id}`);

      socket.emit("solicitudRespuesta", {
        solicitudId: s._id,
        practicanteId: s.practicanteSolicitante._id,
        tareaId: s.tarea._id,
        tareaNombre: s.tarea?.nombre,
        aprobado: false,
      });

      setSolicitudes((prev) => prev.filter((item) => item._id !== s._id));
    } catch (error) {
      console.error("❌ Error al rechazar:", error);
    }
  };

  return (
    <div className="notificaciones-container">
      <h2>Solicitudes pendientes</h2>

      {solicitudes.length === 0 ? (
        <p>No hay solicitudes pendientes.</p>
      ) : (
        solicitudes.map((s) => (
          <div key={s._id} className="solicitud-card">
            <p>
              El practicante <strong>{s.practicanteSolicitante?.nombre}</strong> quiere
              colaborar en la tarea <strong>{s.tarea?.nombre}</strong>.
            </p>
            <button className="btn-aceptar" onClick={() => aceptarSolicitud(s)}>
              Aceptar
            </button>
            <button className="btn-rechazar" onClick={() => rechazarSolicitud(s)}>
              Rechazar
            </button>
          </div>
        ))
      )}
    </div>
  );
}
