import { Router } from "express";
import { createFile, deleteFile } from "../controller/fileController.js";

const router = Router();

router.post("/create", createFile);
router.delete("/delete", deleteFile);

export default router;
