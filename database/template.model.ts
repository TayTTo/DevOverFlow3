import mongoose, { type Types } from "mongoose";
const { model, models, Schema } = mongoose;

export interface IModel {}

const ModelSchema = new Schema<IModel>({}, { timestamps: true });

const Model = models?.Model || model<IModel>("Model", ModelSchema);

export default Model;
