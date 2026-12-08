import * as auth from "../services/authService.js";
import { loginSchema, refreshSchema, registerSchema } from "../validation.js";

export const register = async (req, res) => res.status(201).json(await auth.register(registerSchema.parse(req.body)));

export const login = async (req, res) => res.json(await auth.login(loginSchema.parse(req.body)));

export const refresh = async (req, res) => res.json(await auth.refresh(refreshSchema.parse(req.body).refreshToken));

export async function logout(req, res) {
  await auth.logout(refreshSchema.parse(req.body).refreshToken);
  res.status(204).end();
}

export const me = async (req, res) => res.json(await auth.me(req.user.id));
