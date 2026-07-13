import { Request, Response, NextFunction } from "express";

const sanitizeValue = (value: any): any => {
  if (typeof value === "string") {
    return value.replace(/\$/g, "");
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value !== null && typeof value === "object") {
    const sanitized: any = {};

    for (const key in value) {
      if (key.startsWith("$") || key.includes(".")) continue;
      sanitized[key] = sanitizeValue(value[key]);
    }

    return sanitized;
  }

  return value;
};

const sanitizeRequest = (req: Request, res: Response, next: NextFunction) => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }

  if (req.query) {
    (req as any).cleanQuery = sanitizeValue(req.query);
  }

  if (req.params) {
    req.params = sanitizeValue(req.params);
  }

  next();
};

export default sanitizeRequest;
