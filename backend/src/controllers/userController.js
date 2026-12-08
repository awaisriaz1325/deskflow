import * as users from "../services/userService.js";
import { createUserSchema, roleSchema } from "../validation.js";

export const list = async (req, res) => res.json(await users.listUsers());

export const create = async (req, res) => res.status(201).json(await users.createUser(createUserSchema.parse(req.body)));

export const changeRole = async (req, res) => res.json(await users.changeRole(req.user, req.params.id, roleSchema.parse(req.body).role));
