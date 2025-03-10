import { Router } from "express";
import {
    listLinks,
    createLink,
    deleteLink,
} from "../controller/linkController.js";

const router = Router();

router.get("/list", listLinks);
router.post("/create", createLink);
router.delete("/delete", deleteLink);

export default router;
