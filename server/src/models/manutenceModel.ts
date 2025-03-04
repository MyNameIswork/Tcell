import mongoose, { Schema, model, Types } from "mongoose";

import { enumManutence, enumManutenceBrand } from "../utils/enumList.js";

interface IManutence {
    _id: Types.ObjectId;
    adminId: Types.ObjectId;
    manutence: string;
    brand: string;
    models: { model: string; price: number }[]; // Alterando para um array de objetos
    createdAt: Date;
    updatedAt: Date;
}

const manutenceSchema = new Schema<IManutence>(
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

const manutenceModel = model<IManutence>("manutences", manutenceSchema);

export default manutenceModel;
