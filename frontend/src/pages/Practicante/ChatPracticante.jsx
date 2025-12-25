// src/pages/Practicante/ChatPracticante.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import "./chatPracticante.css"; // usa los estilos existentes

export default function ChatPracticante({ socket, usuario }) {
  const practicanteId = usuario?.id || usuario?._id;
  const trabajadorId = usuario?.trabajadorVinculado || null;

  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");

  useEffect(() => {
    if (!socket || !practicanteId) return;

    const cargarMensajes = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4000/api/mensajes/${practicanteId}`
        );

        const filtrados = res.data.map((m) => ({
          _id: m._id,
          remitente:
            m.tipoRemitente ||
            (m.remitente === practicanteId ? "Practicante" : "Trabajador"),
          contenido: m.contenido,
        }));

        setMensajes(filtrados);
      } catch (err) {
        console.error("❌ Error cargando mensajes:", err);
      }
    };

    cargarMensajes();

    socket.on("nuevoMensaje", (data) => {
      setMensajes((prev) => {
        if (prev.find((m) => m._id === data._id)) return prev;
        return [...prev, data];
      });
    });

    socket.on("mensajeEliminado", (id) => {
      setMensajes((prev) => prev.filter((m) => m._id !== id));
    });

    return () => {
      socket.off("nuevoMensaje");
      socket.off("mensajeEliminado");
    };
  }, [socket, practicanteId]);

  const enviarMensaje = () => {
    if (!socket || !trabajadorId || !nuevoMensaje.trim()) return;

    socket.emit("test-practicante", {
      trabajadorId,
      contenido: nuevoMensaje,
    });

    setNuevoMensaje("");
  };

  const eliminarMensaje = (id) => {
    socket.emit("eliminarMensaje", id);
  };

  return (
    <div className="consulta-container">
      <h2 className="consulta-title">Chat con Trabajador</h2>

      <div className="chat-section">
        <div className="chat-box">
          {mensajes.map((m) => (
            <div
              key={m._id}
              className={m.remitente === "Practicante" ? "msg msg-user" : "msg msg-trabajador"}
            >
              <span>
                <b>{m.remitente}:</b> {m.contenido}
              </span>

              {m.remitente === "Practicante" && (
                <button onClick={() => eliminarMensaje(m._id)}>❌</button>
              )}
            </div>
          ))}
        </div>

        <div className="input-box">
          <input
            type="text"
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            placeholder="Escribe un mensaje..."
            onKeyDown={(e) => e.key === "Enter" && enviarMensaje()}
          />
          <button onClick={enviarMensaje}>Enviar</button>
        </div>
      </div>
    </div>
  );
}
