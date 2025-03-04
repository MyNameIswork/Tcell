import { Router } from "express";

import User from "./userRoute";
import Product from "./productRoute";
import Manutence from "./manutenceRoute";
import Link from "./linkRoute";
import File from "./fileRoute";

const router = Router();

router.use("/user", User);
router.use("/product", Product);
router.use("/manutence", Manutence);
router.use("/link", Link);
router.use("/file", File);

export default router;
