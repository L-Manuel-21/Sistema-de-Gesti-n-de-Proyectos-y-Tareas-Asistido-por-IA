import Jefe from "../models/Jefe.js";
import Trabajador from "../models/Trabajador.js";
import Practicante from "../models/Practicante.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario en los 3 modelos
    let usuario =
      (await Jefe.findOne({ email })) ||
      (await Trabajador.findOne({ email })) ||
      (await Practicante.findOne({ email }));

    if (!usuario) {
      return res.status(400).json({ msg: "Usuario no encontrado" });
    }

    // Verificar contraseña
    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) {
      return res.status(400).json({ msg: "Contraseña incorrecta" });
    }

    // =============================
    // Cargar relaciones necesarias
    // =============================
    let practicanteVinculado = null;
    let trabajadorVinculado = null;

    if (usuario.rol === "trabajador") {
      // Buscar un practicante que tenga este trabajador asignado
      const practicante = await Practicante.findOne({
        trabajadorVinculado: usuario._id
      }).select("_id nombre apellido");

      if (practicante) {
        practicanteVinculado = practicante._id;
      }
    }

    if (usuario.rol === "practicante") {
      // Este practicante ya tiene el trabajador vinculado
      trabajadorVinculado = usuario.trabajadorVinculado || null;
    }

    // =============================
    // Generar JWT
    // =============================
    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // =============================
    // Respuesta final
    // =============================
    return res.json({
      msg: "Login exitoso",
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol,
        email: usuario.email,
        practicanteVinculado,  // Solo si es trabajador
        trabajadorVinculado     // Solo si es practicante
      }
    });
  } catch (error) {
    console.error("❌ Error en login:", error);
    res.status(500).json({ msg: "Error en el servidor" });
  }
};
