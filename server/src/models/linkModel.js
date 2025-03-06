import { Schema, model } from "mongoose";

const linkSchema = new Schema(
    {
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

const linkModel = model("links", linkSchema);

export default linkModel;
