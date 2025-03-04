import { Router } from "express";

import User from "./userRoute.js";
import Product from "./productRoute.js";
import Manutence from "./manutenceRoute.js";
import Link from "./linkRoute.js";
import File from "./fileRoute.js";

const router = Router();

router.use("/user", User);
router.use("/product", Product);
router.use("/manutence", Manutence);
router.use("/link", Link);
router.use("/file", File);

export default router;
