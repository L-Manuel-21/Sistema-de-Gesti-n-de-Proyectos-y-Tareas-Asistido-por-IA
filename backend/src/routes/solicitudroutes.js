import { Router } from "express";
import {
  crearSolicitud,
  obtenerSolicitudesParaTrabajador,
  aceptarSolicitud,
  rechazarSolicitud,
  marcarLeida
} from "../controllers/solicitudColaboracionController.js";

const router = Router();

router.post("/crear", crearSolicitud);

router.get("/trabajador/:trabajadorId", obtenerSolicitudesParaTrabajador);

router.put("/aceptar/:solicitudId", aceptarSolicitud);

router.put("/rechazar/:solicitudId", rechazarSolicitud);

router.put("/leida/:solicitudId", marcarLeida);

export default router;
