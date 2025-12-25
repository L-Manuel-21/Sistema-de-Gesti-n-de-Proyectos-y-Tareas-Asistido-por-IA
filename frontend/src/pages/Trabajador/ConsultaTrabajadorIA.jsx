// src/pages/Trabajador/ConsultaTrabajadorIA.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import "./ConsultaTrabajadorIA.css";

export default function ConsultaTrabajadorIA({ socket }) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const trabajadorId = usuario?._id ?? usuario?.id;
  const practicanteId = usuario?.practicanteVinculado || null;

  const [mensajes, setMensajes] = useState(() => {
    // Cargar mensajes guardados en localStorage
    const saved = localStorage.getItem("chatMensajes");
    return saved ? JSON.parse(saved) : [];
  });
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [consultandoIA, setConsultandoIA] = useState(false);

  // Guardar mensajes en localStorage cada vez que cambian
  useEffect(() => {
    localStorage.setItem("chatMensajes", JSON.stringify(mensajes));
  }, [mensajes]);

  // =======================
  // CARGAR MENSAJES EXISTENTES DEL SERVIDOR
  // =======================
  useEffect(() => {
    if (!trabajadorId) return;

    const cargarMensajes = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4000/api/mensajes/${trabajadorId}`
        );

        const filtrados = res.data.map((m) => ({
          _id: m._id,
          contenido: m.contenido,
          remitente:
            m.tipoRemitente ||
            (m.remitente === trabajadorId ? "Trabajador" : "Practicante"),
        }));

        setMensajes(filtrados);
      } catch (error) {
        console.error("❌ Error cargando mensajes:", error);
      }
    };

    cargarMensajes();
  }, [trabajadorId]);

  // =======================
  // SOCKET.IO - MENSAJES EN TIEMPO REAL
  // =======================
  useEffect(() => {
    if (!socket) return;

    const handleNuevoMensaje = (data) => {
      setMensajes((prev) => [...prev, data]);
    };

    const handleMensajeEliminado = (id) => {
      setMensajes((prev) => prev.filter((m) => m._id !== id));
    };

    socket.on("nuevoMensaje", handleNuevoMensaje);
    socket.on("mensajeEliminado", handleMensajeEliminado);

    return () => {
      socket.off("nuevoMensaje", handleNuevoMensaje);
      socket.off("mensajeEliminado", handleMensajeEliminado);
    };
  }, [socket]);

  // =======================
  // ENVIAR MENSAJE AL PRACTICANTE
  // =======================
  const enviarMensaje = () => {
    if (!socket || !practicanteId || !nuevoMensaje.trim()) return;

    const msg = {
      _id: Date.now(),
      contenido: nuevoMensaje,
      remitente: "Trabajador",
    };

    socket.emit("test-trabajador", {
      practicanteId,
      contenido: nuevoMensaje,
    });

    setMensajes((prev) => [...prev, msg]);
    setNuevoMensaje("");
  };

  const eliminarMensaje = (id) => {
    if (!socket) return;
    socket.emit("eliminarMensaje", id);
    // También eliminar localmente
    setMensajes((prev) => prev.filter((m) => m._id !== id));
  };

  // =======================
  // CONSULTAR IA DEL JEFE
  // =======================
  const consultarJefeIA = async () => {
    if (!nuevoMensaje.trim()) return;

    setConsultandoIA(true);

    // Agregamos el mensaje del trabajador al chat
    const trabajadorMsg = {
      _id: Date.now(),
      contenido: nuevoMensaje,
      remitente: "Trabajador",
    };
    setMensajes((prev) => [...prev, trabajadorMsg]);

    try {
      const res = await axios.post("http://localhost:4000/api/jefe-ia/ask", {
        prompt: nuevoMensaje,
        trabajadorId,
      });

      const respuestaIA = {
        _id: Date.now() + 1,
        contenido: res.data.answer,
        remitente: "Jefe IA",
      };

      setMensajes((prev) => [...prev, respuestaIA]);
    } catch (error) {
      console.error("❌ Error consultando IA:", error);
      const respuestaError = {
        _id: Date.now() + 2,
        contenido: "Error consultando la IA.",
        remitente: "Jefe IA",
      };
      setMensajes((prev) => [...prev, respuestaError]);
    } finally {
      setNuevoMensaje("");
      setConsultandoIA(false);
    }
  };

  return (
    <div className="chat-trabajador-container">
      <h2>Chat con el practicante</h2>

      <div className="chat-box">
        {mensajes.map((m) => (
          <div key={m._id} className="chat-msg">
            <span>
              <strong>{m.remitente}:</strong> {m.contenido}
            </span>
            {m.remitente === "Trabajador" && (
              <button className="delete-btn" onClick={() => eliminarMensaje(m._id)}>
                ❌
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={nuevoMensaje}
          onChange={(e) => setNuevoMensaje(e.target.value)}
          placeholder="Escribe un mensaje..."
        />
        <button onClick={enviarMensaje}>Enviar</button>
        <button onClick={consultarJefeIA} disabled={consultandoIA}>
          {consultandoIA ? "Consultando IA..." : "Preguntar a Jefe IA"}
        </button>
      </div>
    </div>
  );
}
