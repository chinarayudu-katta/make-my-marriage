export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;

  try {
    return new URL(origin).host.toLowerCase() === host.split(",")[0].trim().toLowerCase();
  } catch {
    return false;
  }
}

export function getClientAddress(request: Request): string {
  // A trusted reverse proxy should overwrite X-Forwarded-For or append the
  // address of its direct peer. The rightmost entry is therefore the one
  // controlled by that proxy, not an earlier value supplied by the caller.
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",").at(-1)?.trim() || "unknown";
}

