import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AppError, notFound } from "../lib/errors.js";
import { tenantContext } from "../lib/tenantContext.js";
import { Session } from "../models/session.js";
import { Tenant } from "../models/tenant.js";
import { User } from "../models/user.js";

const refreshDays = 7;

const hash = (token) => createHash("sha256").update(token).digest("hex");

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role, tenantId: user.tenantId });

async function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: String(user._id), tenantId: String(user.tenantId), role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: "15m" },
  );
  const refreshToken = randomBytes(40).toString("hex");
  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
  await Session.create({ user: user._id, tokenHash: hash(refreshToken), expiresAt });
  return { accessToken, refreshToken, user: publicUser(user) };
}

export const hashPassword = (password) => bcrypt.hash(password, 10);

export async function register({ company, name, email, password }) {
  if (await User.exists({ email })) throw new AppError(409, "EMAIL_TAKEN", "Email is already registered");
  const tenant = await Tenant.create({ name: company });
  const passwordHash = await hashPassword(password);
  const user = await tenantContext.run({ tenantId: tenant._id }, () =>
    User.create({ name, email, passwordHash, role: "admin" }),
  );
  return issueTokens(user);
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select("+passwordHash");
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
  return issueTokens(user);
}

export async function refresh(refreshToken) {
  const session = await Session.findOneAndDelete({ tokenHash: hash(refreshToken) });
  if (!session) throw new AppError(401, "INVALID_REFRESH", "Refresh token is invalid or expired");
  const user = await User.findById(session.user);
  if (!user) throw new AppError(401, "INVALID_REFRESH", "User no longer exists");
  return issueTokens(user);
}

export const logout = (refreshToken) => Session.deleteOne({ tokenHash: hash(refreshToken) });

export async function me(userId) {
  const user = await User.findById(userId);
  if (!user) throw notFound("User");
  return publicUser(user);
}
