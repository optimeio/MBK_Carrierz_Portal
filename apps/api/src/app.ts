import cors from "cors";
import express from "express";
import { apiRouter } from "./routes";
import { errorMiddleware } from "./shared/middleware/error.middleware";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api", apiRouter);
  app.use(errorMiddleware);

  return app;
}
