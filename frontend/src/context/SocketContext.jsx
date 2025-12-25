// src/context/SocketContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  useEffect(() => {
    if (!usuario?._id && !usuario?.id) return;

    const s = io("http://localhost:4000", {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
    });

    const userId = usuario._id ?? usuario.id;
    s.emit("joinRoom", userId);

    console.log("🟢 Socket conectado:", s.id);
    console.log(`📌 Sala unida: ${userId}`);

    setSocket(s);

    return () => {
      s.disconnect();
      console.log("🔴 Socket desconectado");
    };
  }, [usuario]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
