// src/pages/Practicante/PracticantePage.jsx
import { useState, useEffect } from "react";
import { io } from "socket.io-client";

import ListTareasPracticante from "./ListTareasPracticante";
import ConsultaPracticanteIA from "./ConsultaPracticanteIA";
import ChatPracticante from "./ChatPracticante";
import ReportesTareas from "./ReportesTareas";

import "./PracticantePage.css";

let socket;

export default function PracticantePage() {
  const [usuario, setUsuario] = useState(null);
  const [seccion, setSeccion] = useState("tareas");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("usuario"));
    if (storedUser) {
      setUsuario(storedUser);

      const practicanteId = storedUser.id || storedUser._id;

      socket = io("http://localhost:4000", {
        transports: ["websocket"],
      });

      socket.on("connect", () => {
        console.log("🟢 Socket PRACTICANTE conectado:", socket.id);
        socket.emit("joinRoom", practicanteId);
      });
    }

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  if (!usuario) return <p>Cargando usuario...</p>;

  return (
    <div className="practicante-layout">
      <aside className="sidebar">
        <h2 className="sidebar-title">👷 Hola, {usuario.nombre}</h2>

        <button
          className={seccion === "tareas" ? "active" : ""}
          onClick={() => setSeccion("tareas")}
        >
          📝 Mis Tareas
        </button>

        <button
          className={seccion === "chatIA" ? "active" : ""}
          onClick={() => setSeccion("chatIA")}
        >
          🤖 Chat IA
        </button>

        <button
          className={seccion === "chatTrabajador" ? "active" : ""}
          onClick={() => setSeccion("chatTrabajador")}
        >
          💬 Chat Trabajador
        </button>

        <button
          className={seccion === "reportes" ? "active" : ""}
          onClick={() => setSeccion("reportes")}
        >
          📊 Mis Reportes
        </button>
      </aside>

      <main className="contenido">
        {seccion === "tareas" && (
          <ListTareasPracticante socket={socket} usuario={usuario} />
        )}
        {seccion === "chatIA" && (
          <ConsultaPracticanteIA socket={socket} usuario={usuario} />
        )}
        {seccion === "chatTrabajador" && (
          <ChatPracticante socket={socket} usuario={usuario} />
        )}
        {seccion === "reportes" && <ReportesTareas usuario={usuario} />}
      </main>
    </div>
  );
}
