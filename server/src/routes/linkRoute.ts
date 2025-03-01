import { Router } from "express";
import { createLink, deleteLink } from "../controller/linkController.ts";

const router = Router();

router.post("/create", createLink);
router.delete("/delete", deleteLink);

export default router;
