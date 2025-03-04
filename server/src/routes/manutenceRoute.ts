import { Router } from "express";
import { createManutence } from "../controller/manutenceController.js";

const router = Router();

router.post("/create", createManutence);

export default router;
