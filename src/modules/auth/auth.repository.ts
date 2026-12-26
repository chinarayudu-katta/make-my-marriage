import { UserModel } from "./models/user.model";
import { SessionModel } from "./models/session.model";
import { AuthRateLimitModel } from "./models/auth-rate-limit.model";

export type PublicUser = { id: string; name: string; email: string };

function toPublicUser(user: { _id: { toString(): string }; name: string; email: string }): PublicUser {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<PublicUser> {
  const user = await UserModel.create({ ...input, lastLoginAt: new Date() });
  return toPublicUser(user);
}

export async function findUserForLogin(email: string) {
  return UserModel.findOne({ email }).select("+passwordHash");
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const user = await UserModel.findById(id).select("name email status");
  if (!user || user.status !== "ACTIVE") return null;
  return toPublicUser(user);
}

export async function recordSuccessfulLogin(id: string): Promise<void> {
  await UserModel.updateOne({ _id: id }, { $set: { lastLoginAt: new Date() } });
}

export async function createSession(input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  await SessionModel.create(input);
}

export async function findActiveSession(tokenHash: string, now: Date) {
  return SessionModel.findOne({ tokenHash, revokedAt: null, expiresAt: { $gt: now } })
    .select("userId expiresAt")
    .lean();
}

export async function revokeSession(tokenHash: string, now: Date): Promise<void> {
  await SessionModel.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: now } },
  );
}

export async function incrementRateLimit(keyHash: string, expiresAt: Date): Promise<number> {
  try {
    const record = await AuthRateLimitModel.findOneAndUpdate(
      { keyHash },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();
    return record?.count ?? 0;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      const record = await AuthRateLimitModel.findOneAndUpdate(
        { keyHash },
        { $inc: { count: 1 } },
        { new: true },
      ).lean();
      return record?.count ?? 0;
    }
    throw error;
  }
}
