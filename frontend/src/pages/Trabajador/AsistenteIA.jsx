// src/pages/Trabajador/AsistenteIA.jsx
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import "./AsistenteIA.css";

export default function AsistenteIA({ trabajadorId }) {
  const [mensaje, setMensaje] = useState("");
  const [mensajesIA, setMensajesIA] = useState([]);
  const [loadingIA, setLoadingIA] = useState(false);

  const storageKeyRef = useRef(null);
  const endOfChatRef = useRef(null);

  // 🔹 Cargar chat del trabajador desde localStorage
  useEffect(() => {
    if (trabajadorId && !storageKeyRef.current) {
      storageKeyRef.current = `chat_ia_trabajador_${trabajadorId}`;
      const saved = localStorage.getItem(storageKeyRef.current);
      if (saved) setMensajesIA(JSON.parse(saved));
    }
  }, [trabajadorId]);

  // 💾 Guardar chat en localStorage
  useEffect(() => {
    if (storageKeyRef.current) {
      localStorage.setItem(storageKeyRef.current, JSON.stringify(mensajesIA));
    }
  }, [mensajesIA]);

  // ⬇️ Auto scroll al último mensaje
  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajesIA]);

  // 🧹 Limpiar chat
  const handleClearChat = () => {
    if (!storageKeyRef.current) return;
    if (!window.confirm("¿Deseas limpiar el chat IA?")) return;
    localStorage.removeItem(storageKeyRef.current);
    setMensajesIA([]);
  };

  // 🔹 Enviar mensaje a la IA
  const handleEnviar = async () => {
    if (!mensaje.trim()) return;

    setMensajesIA((prev) => [...prev, { remitente: "usuario", texto: mensaje }]);
    setMensaje("");
    setLoadingIA(true);

    try {
      const res = await fetch("http://localhost:4000/api/ia-trabajador/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: mensaje, trabajadorId }), // <- CORRECCIÓN
      });

      const data = await res.json();

      setMensajesIA((prev) => [
        ...prev,
        { remitente: "ia", texto: data.answer || "Sin respuesta." }, // <- CORRECCIÓN
      ]);
    } catch {
      setMensajesIA((prev) => [...prev, { remitente: "ia", texto: "Error de servidor." }]);
    }

    setLoadingIA(false);
  };

  return (
    <div className="consulta-container">
      <div className="consulta-header">
        <h2>Asistente IA</h2>
        <button onClick={handleClearChat} disabled={!mensajesIA.length}>
          Limpiar chat
        </button>
      </div>

      <div className="chat-box">
        {mensajesIA.length === 0 && <p className="chat-empty">No hay mensajes.</p>}

        {mensajesIA.map((m, i) => (
          <div key={i} className={m.remitente === "usuario" ? "msg msg-user" : "msg msg-ia"}>
            <ReactMarkdown>{m.texto}</ReactMarkdown>
          </div>
        ))}

        <div ref={endOfChatRef} />
      </div>

      <div className="input-box">
        <input
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleEnviar()}
          placeholder="Escribe tu mensaje..."
        />
        <button onClick={handleEnviar} disabled={loadingIA}>
          {loadingIA ? "..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}
