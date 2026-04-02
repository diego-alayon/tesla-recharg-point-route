import { Router } from "express";
import { routeSearch } from "../controllers/routeSearchController";

const router = Router();

router.post("/route-search", routeSearch);

export default router;
