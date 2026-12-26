import { getClientAddress } from "@/server/auth/request-security";

describe("getClientAddress", () => {
  function requestWithHeaders(values: Record<string, string>): Request {
    return {
      headers: { get: (name: string) => values[name] ?? null },
    } as unknown as Request;
  }

  it("uses the rightmost forwarded address so earlier caller values cannot override it", () => {
    const request = requestWithHeaders({ "x-forwarded-for": "198.51.100.10, 203.0.113.20" });

    expect(getClientAddress(request)).toBe("203.0.113.20");
  });

  it("does not trust x-real-ip when no forwarded address is present", () => {
    const request = requestWithHeaders({ "x-real-ip": "198.51.100.10" });

    expect(getClientAddress(request)).toBe("unknown");
  });
});
