import { Router } from "express";
import {
    listProducts,
    listLimitedProducts,
    createProduct,
    deleteProduct,
} from "../controller/productController.js";

import upload from "../config/multerConfig.js";

const router = Router();

router.get("/list", listProducts);
router.get("/store/:page", listLimitedProducts);
router.post("/create", upload.array("photos", 3), createProduct);
router.delete("/delete", deleteProduct);

export default router;
