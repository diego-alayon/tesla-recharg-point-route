import { Router } from "express";
import { getCharger } from "../controllers/chargerController";

const router = Router();

router.get("/chargers/:id", getCharger);

export default router;
