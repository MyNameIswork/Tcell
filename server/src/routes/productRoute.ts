import { Router } from "express";
import {
  createProduct,
  deleteProduct,
} from "../controller/productController.ts";

import upload from "../config/multerConfig.ts";

const router = Router();

router.post("/create", upload.array("photos", 3), createProduct);
router.delete("/delete", deleteProduct);

export default router;
