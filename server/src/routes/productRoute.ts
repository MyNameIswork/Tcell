import { Router } from "express";
import {
    listProducts,
    createProduct,
    deleteProduct,
} from "../controller/productController.js";

import upload from "../config/multerConfig.js";

const router = Router();

router.get("/list", listProducts);
router.post("/create", upload.array("photos", 3), createProduct);
router.delete("/delete", deleteProduct);

export default router;
