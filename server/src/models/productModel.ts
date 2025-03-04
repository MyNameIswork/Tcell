import mongoose, { Types, Schema, model } from "mongoose";

import { enumCategorie } from "../utils/enumList.ts";

interface IProduct {
    _id: Types.ObjectId;
    adminId: Types.ObjectId;
    product: string;
    photos: string[];
    description?: string;
    mode: string;
    categorie: string[];
    price: number;
    stock: number;
    blocked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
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

const productModel = model<IProduct>("products", productSchema);

export default productModel;
