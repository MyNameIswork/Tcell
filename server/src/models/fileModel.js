import mongoose, { Schema, model } from "mongoose";

const fileSchema = new Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
        },
        device: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            required: true,
            unique: true,
        },
        link: {
            type: String,
            required: true,
            unique: true,
        },
    },
    { timestamps: true }
);

const fileModel = model("files", fileSchema);

export default fileModel;
