import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { routes } from "./app/routes";
import httpStatus from "http-status";
import globalErrorHandler from "./app/middleware/globalErrorhandle";
import swaggerUI from "swagger-ui-express";
import swaggerSpec, { swaggerUIOptions } from "./docs/swagger";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import sanitizeRequest from "./app/middleware/sanitizeRequest";
import { config } from "./config";

// middleware
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: config.client_url,
    credentials: true,
  }),
);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "res.cloudinary.com"],
        connectSrc: ["'self'"],
      },
    },
  }),
);

app.use(compression());

// rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    statusCode: httpStatus.TOO_MANY_REQUESTS,
    message: "Too many authentication attempts, please try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/v1/auth", authLimiter);
app.use(sanitizeRequest);
app.use(cookieParser());

app.use(
  "/api/docs",
  swaggerUI.serve,
  swaggerUI.setup(swaggerSpec, swaggerUIOptions),
);
app.use("/api/v1", routes);

app.get("/", async (req: Request, res: Response) => {
  try {
    res.status(200).json({
      statusCode: httpStatus.OK,
      success: true,
      message: "Server Running",
    });
  } catch (error: any) {
    console.error("error", error);
    res.status(500).json({
      statusCode: httpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      message: error.message,
    });
  }
});

// global error handler
app.use(
  (err: Error, req: Request, res: Response, next: express.NextFunction) => {
    globalErrorHandler(err, req, res, next);
  },
);

// handle not found route
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    statusCode: httpStatus.NOT_FOUND,
    success: false,
    path: req.originalUrl,
    message: "Route not found",
  });
});

export default app;
