import argon2 from "argon2";
import { connectToDatabase } from "@/server/database/mongoose";
import { hashAuthToken, createOpaqueToken } from "@/server/auth/token";
import {
  createSession,
  createUser,
  findActiveSession,
  findUserById,
  findUserForLogin,
  incrementRateLimit,
  recordSuccessfulLogin,
  revokeSession,
  type PublicUser,
} from "./auth.repository";
import type { LoginInput, SignupInput } from "./auth.schemas";

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const TEMPORARY_SESSION_LIFETIME_MS = 24 * 60 * 60 * 1000;

export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 409 | 429,
    readonly code: "INVALID_CREDENTIALS" | "EMAIL_IN_USE" | "RATE_LIMITED",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function issueSession(userId: string, lifetimeMs = SESSION_LIFETIME_MS) {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + lifetimeMs);
  await createSession({ userId, tokenHash: hashAuthToken(token), expiresAt });
  return { token, expiresAt };
}

export async function signup(input: SignupInput) {
  await connectToDatabase();
  const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
  let user: PublicUser;
  try {
    user = await createUser({ name: input.name, email: input.email, passwordHash });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AuthError("An account with this email already exists.", 409, "EMAIL_IN_USE");
    }
    throw error;
  }

  const session = await issueSession(user.id);
  return { user, ...session };
}

export async function login(input: LoginInput) {
  await connectToDatabase();
  const user = await findUserForLogin(input.email);
  const validPassword = user?.passwordHash
    ? await argon2.verify(user.passwordHash, input.password)
    : false;

  if (!user || user.status !== "ACTIVE" || !validPassword) {
    throw new AuthError("Email or password is incorrect.", 401, "INVALID_CREDENTIALS");
  }

  await recordSuccessfulLogin(user.id);
  const session = await issueSession(
    user.id,
    input.rememberMe ? SESSION_LIFETIME_MS : TEMPORARY_SESSION_LIFETIME_MS,
  );
  return { user: { id: user.id, name: user.name, email: user.email }, ...session };
}

export async function getUserForSessionToken(token: string): Promise<PublicUser | null> {
  await connectToDatabase();
  const session = await findActiveSession(hashAuthToken(token), new Date());
  if (!session) return null;
  return findUserById(session.userId.toString());
}

export async function logout(token: string): Promise<void> {
  await connectToDatabase();
  await revokeSession(hashAuthToken(token), new Date());
}

export async function enforceAuthRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  await connectToDatabase();
  const bucket = Math.floor(Date.now() / windowMs);
  const keyHash = hashAuthToken(`${scope}:${identifier}:${bucket}`);
  const expiresAt = new Date((bucket + 1) * windowMs + 60_000);
  const count = await incrementRateLimit(keyHash, expiresAt);
  if (count > limit) {
    throw new AuthError("Too many attempts. Please try again later.", 429, "RATE_LIMITED");
  }
}
