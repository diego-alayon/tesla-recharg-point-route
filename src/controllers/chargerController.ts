import { Request, Response } from "express";
import { getChargerById } from "../services/chargerSearchService";

export function getCharger(req: Request, res: Response): void {
  const id = req.params.id as string;

  const charger = getChargerById(id);

  if (!charger) {
    res.status(404).json({ error: `Charger with id "${id}" not found in cache` });
    return;
  }

  res.json(charger);
}
