import { AppError, notFound } from "../lib/errors.js";
import { User } from "../models/user.js";
import { hashPassword } from "./authService.js";

export const listUsers = () => User.find().sort({ role: 1, name: 1 }).lean();

export async function createUser({ name, email, password, role }) {
  if (await User.exists({ email })) throw new AppError(409, "EMAIL_TAKEN", "Email is already registered");
  return User.create({ name, email, role, passwordHash: await hashPassword(password) });
}

export async function changeRole(admin, id, role) {
  if (String(admin.id) === String(id)) throw new AppError(400, "SELF_ROLE_CHANGE", "You cannot change your own role");
  const user = await User.findOneAndUpdate({ _id: id }, { role }, { new: true });
  if (!user) throw notFound("User");
  return user;
}
