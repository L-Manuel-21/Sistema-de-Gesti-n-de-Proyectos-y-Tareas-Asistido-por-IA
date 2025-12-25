import { Router } from "express";
import { askPracticanteIA } from "../controllers/practicanteIAController.js";

const router = Router();

router.post("/ask", askPracticanteIA);

export default router;
