import mongoose, { Schema, model, Types } from "mongoose";

interface IFile {
    _id: Types.ObjectId;
    adminId: Types.ObjectId;
    device: string;
    name: string;
    link: string;
}

const fileSchema = new Schema<IFile>(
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

const fileModel = model<IFile>("files", fileSchema);

export default fileModel;
