import { Router } from "express";
import {
    registerUser,
    alterEmail,
    deleteUser,
} from "../controller/userController.ts";

const router = Router();

router.post("/register", registerUser);
router.patch("/alter/email", alterEmail);
router.delete("/delete", deleteUser);

export default router;
