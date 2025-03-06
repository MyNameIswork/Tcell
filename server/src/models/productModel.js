import mongoose, { Schema, model } from "mongoose";

import { enumCategorie } from "../utils/enumList.js";

const productSchema = new Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
        },
        product: {
            type: String,
            required: true,
            unique: true,
        },
        photos: [
            {
                type: [String],
                maxLength: 3,
            },
        ],
        description: {
            type: String,
            maxLength: 350,
        },
        mode: {
            type: String,
            enum: ["Físico", "Digital"],
            required: true,
        },
        categorie: {
            type: [String],
            enum: enumCategorie,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        stock: {
            type: Number,
            default: 1,
        },
        blocked: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

const productModel = model("products", productSchema);

export default productModel;
