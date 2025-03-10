import { Router } from "express";
import {
    listFiles,
    createFile,
    deleteFile,
} from "../controller/fileController.js";

const router = Router();

router.get("/list", listFiles);
router.post("/create", createFile);
router.delete("/delete", deleteFile);

export default router;
