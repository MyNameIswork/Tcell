import { Router } from "express";
import {
    getListManutence,
    getListModels,
    createManutence,
} from "../controller/manutenceController.js";

const router = Router();

router.get("/list/manutence", getListManutence);
router.get("/list/models", getListModels);
router.post("/create", createManutence);

export default router;
