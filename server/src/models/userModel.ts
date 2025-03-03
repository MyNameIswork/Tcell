import mongoose, { Schema, model, Types } from "mongoose";

interface IUser {
    _id: Types.ObjectId;
    productId: Types.ObjectId[];
    manutenceId: Types.ObjectId[];
    fileId: Types.ObjectId[];
    linkId: Types.ObjectId[];
    username: string;
    email: string;
    password: string;
    role: string;
    blocked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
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

const userModel = model<IUser>("users", userSchema);

export default userModel;
