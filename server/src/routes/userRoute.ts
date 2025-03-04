import { Router } from "express";
import {
    registerUser,
    loginUser,
    alterEmail,
    deleteUser,
} from "../controller/userController.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.patch("/alter/email", alterEmail);
router.delete("/delete", deleteUser);

export default router;
