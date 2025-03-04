import { Router } from "express";
import { createLink, deleteLink } from "../controller/linkController.js";

const router = Router();

router.post("/create", createLink);
router.delete("/delete", deleteLink);

export default router;
