import { Router } from "express";

import User from "./userRoute.ts";
import Product from "./productRoute.ts";
import Manutence from "./manutenceRoute.ts";
import Link from "./linkRoute.ts";
import File from "./fileRoute.ts";

const router = Router();

router.use("/user", User);
router.use("/product", Product);
router.use("/manutence", Manutence);
router.use("/link", Link);
router.use("/file", File);

export default router;
