import { failure, sameOrigin } from "@/server/demo/http";
import { getDemo, viewerId } from "@/server/demo/store";
import { realtime } from "@/server/providers/realtime";
import { DashboardError } from "@/server/services/dashboard";
import { actionSchema, applyAction } from "@/server/services/dashboard-actions";

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const id = await viewerId();
    if (!id) throw new DashboardError("Sign in first.", 401);
    const action = actionSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!action.success)
      throw new DashboardError("Check your details and try again.", 400);
    for (const user of applyAction(
      getDemo().state,
      id,
      action.data,
      Date.now(),
    ))
      realtime.publish(user);
    return Response.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
