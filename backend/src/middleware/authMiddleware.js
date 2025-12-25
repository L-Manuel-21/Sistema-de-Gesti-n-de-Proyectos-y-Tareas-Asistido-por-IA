import jwt from "jsonwebtoken";
import Trabajador from "../models/Trabajador.js";
import Practicante from "../models/Practicante.js";
import Jefe from "../models/Jefe.js";

const JWT_SECRET = process.env.JWT_SECRET || "secreto123";

export const verificarToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "No autorizado. Falta token." });

  try {
    const decode = jwt.verify(token, JWT_SECRET);

    // Buscar usuario en las tres colecciones
    let usuario = await Jefe.findById(decode.id).select("-password");
    if (!usuario) usuario = await Trabajador.findById(decode.id).select("-password");
    if (!usuario) usuario = await Practicante.findById(decode.id).select("-password");

    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });

    req.usuario = usuario;
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
};

// Middleware de roles
export const permitirRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ message: "Acceso denegado. No tienes permisos." });
    }
    next();
  };
};
