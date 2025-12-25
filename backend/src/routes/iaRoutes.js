import express from "express";
import { askIA } from "../controllers/IAController.js";

const router = express.Router();

router.post("/ask", askIA);

export default router;
