import mongoose, { Schema, model } from "mongoose";

const userSchema = new Schema()(
    {
        productId: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "products",
            },
        ],
        manutenceId: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "manutences",
            },
        ],
        fileId: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "files",
            },
        ],
        linkId: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "links",
            },
        ],
        username: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            default: "admin",
        },
        blocked: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

const userModel = model("users", userSchema);

export default userModel;
