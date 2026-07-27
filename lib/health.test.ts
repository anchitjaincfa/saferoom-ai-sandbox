import { describe, expect, it } from "vitest";
import { GET } from "../app/api/health/route";

describe("health endpoint", () => {
  it("returns a dynamic, inspectable deployment identity", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.product).toBe("SafeRoom");
    expect(body.environment).toBeTypeOf("string");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
