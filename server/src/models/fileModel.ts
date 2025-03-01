import { Schema, model, Types } from "mongoose";

interface IFile {
  _id: Types.ObjectId;
  name: string;
  link: string;
}

const fileSchema = new Schema<IFile>(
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

const fileModel = model<IFile>("files", fileSchema);

export default fileModel;
