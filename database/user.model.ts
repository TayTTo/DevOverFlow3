import mongoose, { type Document } from "mongoose";
// mongoose is CommonJS: Vite's server can't read its named exports, so take them from the default export.
const { model, models, Schema } = mongoose;

export interface IUser {
  name: string,
  username: string,
  email: string,
  bio?: string,
  image?: string,
  location?: string,
  portfolio?: string,
  reputation?: number,
}
export interface IUserDoc extends IUser, Document {}
const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    bio: { type: String },
    image: { type: String },
    location: { type: String },
    portfolio: { type: String },
    reputation: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

const User = models?.User || model<IUser>("User", UserSchema);

export default User;
