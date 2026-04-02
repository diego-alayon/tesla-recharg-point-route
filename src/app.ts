import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes";
import routeSearchRoutes from "./routes/routeSearchRoutes";
import chargerRoutes from "./routes/chargerRoutes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api", routeSearchRoutes);
app.use("/api", chargerRoutes);

export default app;
