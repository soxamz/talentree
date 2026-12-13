import { cookies } from "next/headers";
import { cookieName, userId } from "@/server/demo/store";
import { realtime } from "@/server/providers/realtime";

export async function GET(request: Request) {
  const token = (await cookies()).get(cookieName)?.value;
  const user = userId(token);
  if (!user) return new Response(null, { status: 401 });
  let ticker: ReturnType<typeof setInterval> | undefined;
  const stop = () => {
    clearInterval(ticker);
    request.signal.removeEventListener("abort", stop);
  };
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      let version = realtime.version(user);
      controller.enqueue(encoder.encode("data: ready\n\n"));
      ticker = setInterval(() => {
        if (userId(token) !== user) {
          stop();
          controller.close();
          return;
        }
        const next = realtime.version(user);
        controller.enqueue(
          encoder.encode(
            next === version ? ": heartbeat\n\n" : "data: refresh\n\n",
          ),
        );
        version = next;
      }, 1500);
      request.signal.addEventListener("abort", stop, { once: true });
    },
    cancel: stop,
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
