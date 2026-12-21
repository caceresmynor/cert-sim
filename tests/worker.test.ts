import { describe, expect, it } from "vitest";
import { app } from "../src/worker/index.ts";

describe("In-memory Hono Worker API", () => {
  it("responds 200 OK on GET /api/health with track list and defensive headers", async () => {
    const response = await app.request("/api/health");
    expect(response.status).toBe(200);

    const payload = (await response.json()) as {
      status: string;
      service: string;
      version: string;
      tracks: string[];
    };
    expect(payload).toEqual({
      status: "ok",
      service: "cert-sim",
      version: "0.4.0",
      tracks: ["terraform-004"],
    });

    expect(response.headers.get("Content-Security-Policy")).toContain(
      "default-src 'none'",
    );
    expect(response.headers.get("Strict-Transport-Security")).toContain("max-age=");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns generic 404 JSON on unknown API routes without leaking internals", async () => {
    const response = await app.request("/api/does-not-exist");
    expect(response.status).toBe(404);

    const payload = (await response.json()) as { error: string; message: string };
    expect(payload).toEqual({
      error: "not_found",
      message: "Endpoint not found.",
    });
  });
});
