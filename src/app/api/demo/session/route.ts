import { cookies } from "next/headers";
import { z } from "zod";
import { failure, sameOrigin } from "@/server/demo/http";
import { cookieName, getDemo, lifetime } from "@/server/demo/store";
import { DashboardError } from "@/server/services/dashboard";

const skills = [
  "Guitar",
  "Python",
  "Ceramics",
  "Photography",
  "Watercolour",
] as const;
const input = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("signin"),
    persona: z.enum(["mira", "jo", "noor"]),
  }),
  z.object({
    kind: z.literal("signup"),
    name: z
      .string()
      .trim()
      .min(1)
      .max(24)
      .regex(/^[\p{L}\p{M}'-]+$/u),
    teach: z.enum(skills),
    learn: z.enum(skills),
    zone: z
      .string()
      .max(80)
      .refine((zone) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: zone });
          return true;
        } catch {
          return false;
        }
      }),
  }),
  z.object({ kind: z.literal("signout") }),
]);
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const parsed = input.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw new DashboardError("Check your details and try again.", 400);
    const data = parsed.data;
    const jar = await cookies();
    const previous = jar.get(cookieName)?.value;
    if (data.kind === "signout") {
      if (previous) getDemo().logins.delete(previous);
      jar.delete(cookieName);
      return Response.json({ ok: true });
    }
    const user: string =
      data.kind === "signin" ? data.persona : crypto.randomUUID();
    if (data.kind === "signup") {
      if (data.learn === data.teach)
        throw new DashboardError("Choose two different skills.", 400);
      getDemo().state.users.push({
        id: user,
        name: data.name,
        location: "Location private",
        zone: data.zone,
        teaches: [{ name: data.teach, level: "Beginner" }],
        learns: [{ name: data.learn, level: "Beginner" }],
        languages: ["English"],
        publicProgress: false,
      });
    }
    if (previous) getDemo().logins.delete(previous);
    const token = crypto.randomUUID();
    getDemo().logins.set(token, {
      user,
      expires: Date.now() + lifetime * 1000,
    });
    jar.set(cookieName, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      path: "/",
      sameSite: "lax",
      maxAge: lifetime,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
