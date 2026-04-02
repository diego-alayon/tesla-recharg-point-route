import { z } from "zod";

export const routeSearchSchema = z.object({
  origin: z.string().min(1, "origin is required"),
  destination: z.string().min(1, "destination is required"),
  corridorKm: z.number().min(0.1).max(100).default(5),
  sortBy: z
    .enum(["distanceToRoute", "distanceFromOrigin", "powerKw"])
    .default("distanceToRoute"),
  filters: z
    .object({
      teslaOnly: z.boolean().default(true),
      openToNonTeslaOnly: z.boolean().default(false),
      minPowerKw: z.number().min(0).default(0),
    })
    .default({
      teslaOnly: true,
      openToNonTeslaOnly: false,
      minPowerKw: 0,
    }),
});

export type RouteSearchInput = z.infer<typeof routeSearchSchema>;
