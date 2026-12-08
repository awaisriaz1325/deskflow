import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AppError, forbidden } from "../lib/errors.js";
import { tenantContext } from "../lib/tenantContext.js";

export const verifyToken = (token) => jwt.verify(token, config.jwtSecret);

export function authenticate(req, res, next) {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError(401, "UNAUTHENTICATED", "Missing access token");
  try {
    const claims = verifyToken(token);
    req.user = { id: claims.sub, tenantId: claims.tenantId, role: claims.role, name: claims.name };
  } catch {
    throw new AppError(401, "UNAUTHENTICATED", "Invalid or expired access token");
  }
  tenantContext.run({ tenantId: req.user.tenantId }, next);
}

export const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw forbidden();
  next();
};
