import { Router } from "express";
import { createManutence } from "../controller/manutenceController";

const router = Router();

router.post("/create", createManutence);

export default router;
