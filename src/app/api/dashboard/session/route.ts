import { z } from "zod";
import { ends } from "@/lib/dashboard";
import { failure } from "@/server/demo/http";
import { getDemo, viewerId } from "@/server/demo/store";
import {
  DashboardError,
  joinRoom,
  ownedSession,
} from "@/server/services/dashboard";

const input = z.object({
  id: z.string().min(1).max(80),
  view: z.enum(["ics", "join", "calendar"]),
});
const stamp = (time: number) =>
  new Date(time)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

export async function GET(request: Request) {
  try {
    const user = await viewerId();
    if (!user) throw new DashboardError("Sign in first.", 401);
    const parsed = input.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!parsed.success)
      throw new DashboardError("Session link is invalid.", 400);
    const { id, view } = parsed.data;
    if (view === "join")
      return Response.redirect(joinRoom(getDemo().state, user, id, Date.now()));
    const session = ownedSession(getDemo().state, user, id);
    const title = `Talentree — ${session.skill}`;
    const dates = [stamp(session.start), stamp(ends(session))];
    if (view === "calendar") {
      const url = new URL("https://calendar.google.com/calendar/render");
      url.search = new URLSearchParams({
        action: "TEMPLATE",
        text: title,
        dates: dates.join("/"),
        details: "Join from your Talentree dashboard.",
      }).toString();
      return Response.redirect(url);
    }
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Talentree//Skill Exchange//EN",
      "BEGIN:VEVENT",
      `UID:${session.id}@talentree.demo`,
      `DTSTAMP:${stamp(Date.now())}`,
      `DTSTART:${dates[0]}`,
      `DTEND:${dates[1]}`,
      `SUMMARY:${title}`,
      "DESCRIPTION:Join from your Talentree dashboard.",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    return new Response(ics, {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "content-disposition": 'attachment; filename="talentree.ics"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return failure(error);
  }
}
