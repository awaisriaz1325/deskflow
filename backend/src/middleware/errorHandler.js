import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";

export function errorHandler(error, req, res, next) {
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid input", details } });
  }
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message, details: error.details } });
  }
  if (error.name === "CastError") {
    return res.status(404).json({ error: { code: "NOT_FOUND", message: "Resource not found" } });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: { code: "CONFLICT", message: "Resource already exists" } });
  }
  req.log.error(error);
  res.status(500).json({ error: { code: "INTERNAL", message: "Something went wrong" } });
}

export const notFoundRoute = (req, res) =>
  res.status(404).json({ error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.path} not found` } });
