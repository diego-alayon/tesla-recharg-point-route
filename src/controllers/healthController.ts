import { Request, Response } from "express";

export function healthCheck(_req: Request, res: Response): void {
  res.json({ ok: true });
}
