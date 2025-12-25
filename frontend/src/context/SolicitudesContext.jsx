import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SolicitudesContext = createContext();

export const useSolicitudes = () => useContext(SolicitudesContext);

const socket = io("http://localhost:4000"); // igual que en tu server

export const SolicitudesProvider = ({ children, usuario }) => {
  const [solicitudes, setSolicitudes] = useState([]);

  useEffect(() => {
    if (!usuario?._id) return;

    console.log("🔌 Conectando socket en TRABAJADOR...");

    socket.emit("registrar", usuario._id);

    socket.on("connect", () => {
      console.log("🟢 Socket TRABAJADOR conectado:", socket.id);
    });

    socket.on("nueva-solicitud", (data) => {
      console.log("📥 LLEGÓ NUEVA SOLICITUD AL TRABAJADOR:", data);
      setSolicitudes((prev) => [...prev, data]);
    });

    return () => {
      socket.off("nueva-solicitud");
    };
  }, [usuario]);

  return (
    <SolicitudesContext.Provider value={{ solicitudes, setSolicitudes }}>
      {children}
    </SolicitudesContext.Provider>
  );
};
