import { Hono } from "hono";
import { getTrackIds } from "../tracks/registry.ts";
import { securityHeadersMiddleware } from "./middleware/securityHeaders.ts";

export const SERVICE_NAME = "cert-sim";
export const SERVICE_VERSION = "0.5.0";

export const app = new Hono();

app.use("*", securityHeadersMiddleware);

app.get("/api/health", (c) => {
  return c.json(
    {
      status: "ok",
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      tracks: getTrackIds(),
    },
    200,
  );
});

app.notFound((c) => {
  return c.json(
    {
      error: "not_found",
      message: "Endpoint not found.",
    },
    404,
  );
});

app.onError((_error, c) => {
  return c.json(
    {
      error: "internal_error",
      message: "An unexpected error occurred.",
    },
    500,
  );
});

export default app;
