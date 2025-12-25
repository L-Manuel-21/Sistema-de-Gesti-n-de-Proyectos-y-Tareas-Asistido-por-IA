import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import "./ConsultaPracticanteIA.css";

export default function ConsultaPracticanteIA({ socket, usuario }) {
  const practicanteId = usuario?.id || usuario?._id;

  const [pregunta, setPregunta] = useState("");
  const [mensajesIA, setMensajesIA] = useState([]);
  const [loadingIA, setLoadingIA] = useState(false);

  const storageKeyRef = useRef(null);
  const ultimaTareaRef = useRef(null); // 🔹 Referencia a la última tarea mostrada
  const endOfChatRef = useRef(null);

  // 🟢 UNIRSE A SALA PERSONAL
  useEffect(() => {
    if (socket && practicanteId) {
      socket.emit("joinRoom", practicanteId);
    }
  }, [socket, practicanteId]);

  // 🤖 ESCUCHAR SOLO EVENTOS IA
  useEffect(() => {
    if (!socket) return;

    const handleIANotificacion = (data) => {
      setMensajesIA((prev) => [
        ...prev,
        { remitente: "ia", texto: data.texto, tipo: data.tipo },
      ]);

      // 🔹 Guardar la última tarea mostrada si la IA envía un objeto "tareaMostrada"
      if (data.tareaMostrada) {
        ultimaTareaRef.current = data.tareaMostrada;
        localStorage.setItem(
          `ultimaTarea_${practicanteId}`,
          JSON.stringify(data.tareaMostrada)
        );
      }
    };

    socket.on("ia-notificacion", handleIANotificacion);

    return () => {
      socket.off("ia-notificacion", handleIANotificacion);
    };
  }, [socket, practicanteId]);

  // 🟢 CARGAR CHAT
  useEffect(() => {
    if (practicanteId && !storageKeyRef.current) {
      storageKeyRef.current = `chat_ia_practicante_${practicanteId}`;
      const saved = localStorage.getItem(storageKeyRef.current);
      if (saved) setMensajesIA(JSON.parse(saved));

      // 🔹 Cargar última tarea mostrada
      const tareaGuardada = localStorage.getItem(`ultimaTarea_${practicanteId}`);
      if (tareaGuardada) {
        ultimaTareaRef.current = JSON.parse(tareaGuardada);
      }
    }
  }, [practicanteId]);

  // 💾 GUARDAR CHAT
  useEffect(() => {
    if (storageKeyRef.current) {
      localStorage.setItem(
        storageKeyRef.current,
        JSON.stringify(mensajesIA)
      );
    }
  }, [mensajesIA]);

  // ⬇️ AUTO SCROLL AL ÚLTIMO MENSAJE
  useEffect(() => {
    if (endOfChatRef.current) {
      endOfChatRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensajesIA]);

  // 🧹 LIMPIAR CHAT
  const handleClearChat = () => {
    if (!storageKeyRef.current) return;
    if (!window.confirm("¿Seguro que deseas limpiar el chat IA?")) return;
    localStorage.removeItem(storageKeyRef.current);
    localStorage.removeItem(`ultimaTarea_${practicanteId}`); // 🔹 Limpiar última tarea
    setMensajesIA([]);
    ultimaTareaRef.current = null;
  };

  const handleConsultaIA = async () => {
    if (!pregunta.trim()) return;

    setMensajesIA((prev) => [
      ...prev,
      { remitente: "usuario", texto: pregunta },
    ]);

    setPregunta("");
    setLoadingIA(true);

    try {
      // 🔹 Enviar la última tarea mostrada al backend
      const res = await fetch("http://localhost:4000/api/ia-practicante/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: pregunta, 
          practicanteId,
          ultimaTareaMostrada: ultimaTareaRef.current || null
        }),
      });

      const data = await res.json();

      setMensajesIA((prev) => [
        ...prev,
        { remitente: "ia", texto: data.answer || "Sin respuesta." },
      ]);

      // 🔹 Si la IA devuelve una tareaMostrada, actualizar la referencia
      if (data.tareaMostrada) {
        ultimaTareaRef.current = data.tareaMostrada;
        localStorage.setItem(
          `ultimaTarea_${practicanteId}`,
          JSON.stringify(data.tareaMostrada)
        );
      }
    } catch {
      setMensajesIA((prev) => [
        ...prev,
        { remitente: "ia", texto: "Error de servidor." },
      ]);
    }

    setLoadingIA(false);
  };

  return (
    <div className="consulta-container">
      <div className="consulta-header">
        <h2>Chat con IA</h2>
        <button onClick={handleClearChat} disabled={!mensajesIA.length}>
          Limpiar chat
        </button>
      </div>

      <div className="chat-box">
        {mensajesIA.length === 0 && (
          <p className="chat-empty">No hay mensajes.</p>
        )}

        {mensajesIA.map((m, i) => (
          <div
            key={i}
            className={m.remitente === "usuario" ? "msg msg-user" : "msg msg-ia"}
          >
            <ReactMarkdown>{m.texto}</ReactMarkdown>
          </div>
        ))}

        <div ref={endOfChatRef} />
      </div>

      <div className="input-box">
        <input
          value={pregunta}
          onChange={(e) => setPregunta(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleConsultaIA()}
          placeholder="Escribe tu consulta..."
        />
        <button onClick={handleConsultaIA} disabled={loadingIA}>
          {loadingIA ? "..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}
