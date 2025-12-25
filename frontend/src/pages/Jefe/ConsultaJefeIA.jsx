import { useState } from "react";
import "./ConsultaJefeIA.css";

export default function ConsultaJefeIA() {
  const [pregunta, setPregunta] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleConsulta = async () => {
    if (!pregunta.trim()) return;

    setMensajes((prev) => [
      ...prev,
      { remitente: "usuario", texto: pregunta },
    ]);

    const preguntaActual = pregunta;
    setPregunta("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/api/ia-assistant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: preguntaActual }),
      });

      const data = await res.json();

      setMensajes((prev) => [
        ...prev,
        {
          remitente: "ia",
          texto: data.ok ? data.answer : "Error al obtener respuesta",
        },
      ]);
    } catch (error) {
      setMensajes((prev) => [
        ...prev,
        { remitente: "ia", texto: "Error conectando con el servidor" },
      ]);
    }

    setLoading(false);
  };

  return (
    <div className="consulta-ia-container">
      <h2>Mensajes IA</h2>

      <div className="mensajes-box">
        {mensajes.length === 0 && (
          <div className="mensaje-vacio">
            Escribe una pregunta para comenzar ✨
          </div>
        )}

        {mensajes.map((m, i) => (
          <div
            key={i}
            className={`mensaje ${
              m.remitente === "usuario"
                ? "mensaje-usuario"
                : "mensaje-ia"
            }`}
          >
            {m.texto}
          </div>
        ))}

        {loading && (
          <div className="mensaje-loading">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
        )}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={pregunta}
          placeholder="Escribe tu mensaje..."
          onChange={(e) => setPregunta(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && !loading && handleConsulta()
          }
        />

        <button onClick={handleConsulta} disabled={loading}>
          {loading ? "Enviando..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}
