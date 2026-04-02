import { Request, Response } from "express";
import { routeSearchSchema } from "../schemas/routeSearchSchema";
import { executeRouteSearch } from "../services/routeSearchService";
import { AppError } from "../utils/errors";

export async function routeSearch(req: Request, res: Response): Promise<void> {
  try {
    const parsed = routeSearchSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await executeRouteSearch(parsed.data);
    res.json(result);
  } catch (err: any) {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error("Unhandled error in routeSearch:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
