import mongoose from "mongoose";

export const toObjectId = (id: string | mongoose.Types.ObjectId): mongoose.Types.ObjectId => {
    return new mongoose.Types.ObjectId(id);
};