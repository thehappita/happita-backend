
import type { Request, Response } from "express";

export function notFoundHandler(
  req: Request,
  res: Response
): void {
  res.status(404).json({
    success: false,
    message: "The requested API endpoint was not found.",
    path: req.originalUrl,
  });
}
