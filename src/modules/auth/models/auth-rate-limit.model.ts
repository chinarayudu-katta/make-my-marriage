import mongoose, { Schema } from "mongoose";

const authRateLimitSchema = new Schema(
  {
    keyHash: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: false },
);

authRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AuthRateLimitModel =
  mongoose.models.AuthRateLimit ?? mongoose.model("AuthRateLimit", authRateLimitSchema);
