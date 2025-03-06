import mongoose, { Schema, model } from "mongoose";

import { enumManutence, enumManutenceBrand } from "../utils/enumList.js";

const manutenceSchema = new Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
        },
        manutence: {
            type: String,
            enum: enumManutence,
            required: true,
        },
        brand: {
            type: String,
            required: true,
            enum: enumManutenceBrand,
        },
        models: {
            type: [
                {
                    model: { type: String, required: true }, // Model do dispositivo
                    price: { type: Number, required: true }, // Preço específico por modelo
                },
            ],
            required: true,
        },
    },
    { timestamps: true }
);

const manutenceModel = model("manutences", manutenceSchema);

export default manutenceModel;
