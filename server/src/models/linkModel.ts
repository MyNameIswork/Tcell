import { Schema, model, Types } from "mongoose";

interface ILink {
    _id: Types.ObjectId;
    name: string;
    link: string;
}

const linkSchema = new Schema<ILink>(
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

const linkModel = model<ILink>("links", linkSchema);

export default linkModel;
