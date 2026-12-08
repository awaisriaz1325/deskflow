import { Router } from "express";
import * as auth from "../controllers/authController.js";
import * as misc from "../controllers/miscController.js";
import * as tickets from "../controllers/ticketController.js";
import * as users from "../controllers/userController.js";
import { allow, authenticate } from "../middleware/auth.js";
import { cached } from "../middleware/cache.js";
import { loginLimiter } from "../middleware/rateLimit.js";

export const health = Router();
health.get("/live", misc.live);
health.get("/ready", misc.ready);

export const api = Router();

api.get("/plans", misc.listPlans);
api.post("/auth/register", auth.register);
api.post("/auth/login", loginLimiter, auth.login);
api.post("/auth/refresh", auth.refresh);
api.post("/auth/logout", auth.logout);

api.use(authenticate);

api.get("/auth/me", auth.me);
api.get("/tenants/me", misc.currentTenant);

api.get("/tickets", cached("tickets"), tickets.list);
api.post("/tickets", tickets.create);
api.get("/tickets/:id", tickets.show);
api.patch("/tickets/:id", allow("admin", "agent"), tickets.update);
api.get("/tickets/:id/comments", tickets.comments);
api.post("/tickets/:id/comments", tickets.addComment);
api.get("/stats", cached("stats"), tickets.stats);

api.get("/users", allow("admin"), users.list);
api.post("/users", allow("admin"), users.create);
api.patch("/users/:id/role", allow("admin"), users.changeRole);

api.get("/audit", allow("admin"), misc.audit);
