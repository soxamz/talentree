import { DashboardError } from "@/server/services/dashboard";

export function sameOrigin(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    throw new DashboardError("Request origin is not allowed.", 403);
}

export function failure(error: unknown) {
  const known = error instanceof DashboardError;
  return Response.json(
    { error: known ? error.message : "Please try again." },
    { status: known ? error.status : 500 },
  );
}
