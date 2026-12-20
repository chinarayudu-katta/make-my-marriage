/** @jest-environment node */

import { GET } from "../../src/app/api/v1/health/route";

describe("GET /api/v1/health", () => {
  it("returns a successful health response", async () => {
    const response = GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      success: true,
      data: { status: "ok" },
    });
  });
});
