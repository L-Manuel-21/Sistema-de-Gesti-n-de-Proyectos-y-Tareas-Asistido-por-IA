// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";

// Models
import SolicitudColaboracion from "./models/SolicitudColaboracion.js";
import Tarea from "./models/Tarea.js";
import Mensaje from "./models/Mensaje.js";

// Rutas API
import authRoutes from "./routes/authRoutes.js";
import jefeRoutes from "./routes/jefeRoutes.js";         // Rutas tradicionales del Jefe
import jefeAIRoutes from "./routes/jefeIA.js";          // Rutas IA del Jefe
import proyectoRoutes from "./routes/proyectoRoutes.js";
import tareaRoutes from "./routes/tareaRoutes.js";
import IARoutes from "./routes/iaRoutes.js";
import iaAssistantRoutes from "./routes/iaAssistantRoutes.js";
import trabajadorIARoutes from "./routes/trabajadorIARoutes.js";
import practicanteIARoutes from "./routes/practicanteIARoutes.js";
import solicitudRoutes from "./routes/solicitudRoutes.js";
import mensajeRoutes from "./routes/mensajeRoutes.js";
import reportesRoutes from "./routes/reportesRoutes.js"; 
import reporteProyectoRoutes from "./routes/reporteProyecto.routes.js"; 

dotenv.config();

const app = express();
const httpServer = createServer(app);

// =======================
// 🟣 SOCKET.IO
// =======================
export const io = new Server(httpServer, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("🟢 Usuario conectado:", socket.id);

  // Unirse a sala personal
  socket.on("joinRoom", (userId) => {
    socket.join(userId);
    socket.usuarioId = userId;
    console.log(`📌 Socket ${socket.id} unido a sala ${userId}`);
  });

  // 💬 MENSAJES EN TIEMPO REAL
  const enviarMensaje = async ({
    destinatarioId,
    contenido,
    tipoRemitente,
    tipoDestinatario,
  }) => {
    try {
      const mensaje = await Mensaje.create({
        remitente: socket.usuarioId,
        tipoRemitente,
        destinatario: destinatarioId,
        tipoDestinatario,
        contenido,
      });

      io.to(destinatarioId).emit("nuevoMensaje", mensaje);
      io.to(socket.usuarioId).emit("nuevoMensaje", mensaje);
    } catch (err) {
      console.error("❌ Error guardando mensaje:", err);
    }
  };

  socket.on("test-trabajador", ({ practicanteId, contenido }) => {
    enviarMensaje({
      destinatarioId: practicanteId,
      contenido: contenido || "Mensaje desde TRABAJADOR",
      tipoRemitente: "Trabajador",
      tipoDestinatario: "Practicante",
    });
  });

  socket.on("test-practicante", ({ trabajadorId, contenido }) => {
    enviarMensaje({
      destinatarioId: trabajadorId,
      contenido: contenido || "Mensaje desde PRACTICANTE",
      tipoRemitente: "Practicante",
      tipoDestinatario: "Trabajador",
    });
  });

  // 🗑️ ELIMINAR MENSAJE
  socket.on("eliminarMensaje", async (mensajeId) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(mensajeId)) return;

      const mensaje = await Mensaje.findByIdAndDelete(mensajeId);
      if (!mensaje) return;

      io.to(mensaje.remitente.toString()).emit("mensajeEliminado", mensajeId);
      io.to(mensaje.destinatario.toString()).emit("mensajeEliminado", mensajeId);
    } catch (err) {
      console.error("❌ Error eliminando mensaje:", err);
    }
  });

  // 📩 SOLICITUDES
  socket.on(
    "respuestaColaboracion",
    async ({ solicitudId, practicanteId, tareaId, aprobado }) => {
      try {
        const solicitud = await SolicitudColaboracion.findByIdAndUpdate(
          solicitudId,
          {
            estado: aprobado ? "aceptado" : "rechazado",
            mensaje: aprobado ? "Solicitud aprobada" : "Solicitud rechazada",
            leído: false,
          },
          { new: true }
        );

        if (aprobado) {
          await Tarea.findByIdAndUpdate(tareaId, {
            $push: { colaboradores: practicanteId },
          });
        }

        const tareaInfo = await Tarea.findById(tareaId).select("nombre");

        io.to(practicanteId).emit(
          aprobado ? "solicitud-aceptada" : "solicitud-rechazada",
          {
            solicitudId,
            tarea: tareaInfo?.nombre,
            trabajador: "Trabajador",
          }
        );
      } catch (err) {
        console.error("❌ Error en respuesta de solicitud:", err);
      }
    }
  );

  socket.on("disconnect", () => {
    console.log("🔴 Usuario desconectado:", socket.id);
  });
});

// =======================
// 🧩 MIDDLEWARES
// =======================
app.use(cors());
app.use(express.json());

// =======================
// 🛢️ BASE DE DATOS
// =======================
connectDB();

// Exponer io a controllers
app.set("io", io);

// =======================
// 🚀 RUTAS API
// =======================
app.use("/api/auth", authRoutes);
app.use("/api/jefe", jefeRoutes);       // Rutas tradicionales del Jefe
app.use("/api/jefe-ia", jefeAIRoutes);  // Rutas IA del Jefe
app.use("/api/proyecto", proyectoRoutes);
app.use("/api/tareas", tareaRoutes);
app.use("/api/ia", IARoutes);
app.use("/api/ia-assistant", iaAssistantRoutes);
app.use("/api/ia-practicante", practicanteIARoutes);
app.use("/api/ia-trabajador", trabajadorIARoutes);
app.use("/api/solicitudes", solicitudRoutes);
app.use("/api/mensajes", mensajeRoutes);

// 🔹 Reportes
app.use("/api/reportes", reportesRoutes);             // Reportes Practicantes
app.use("/api/reportes-proyecto", reporteProyectoRoutes); // Reportes Trabajadores

// =======================
// 🔊 SERVIDOR
// =======================
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
