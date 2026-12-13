import { cookies } from "next/headers";
import { connection } from "next/server";
import { seed } from "./seed";

export const cookieName = "talentree-demo";
export const lifetime = 8 * 60 * 60;
function createStore() {
  return {
    state: seed(Date.now()),
    logins: new Map<string, { user: string; expires: number }>(),
    versions: new Map<string, number>(),
  };
}
const runtime = globalThis as typeof globalThis & {
  talentreeDemo?: ReturnType<typeof createStore>;
};
export function getDemo() {
  if (!runtime.talentreeDemo) runtime.talentreeDemo = createStore();
  return runtime.talentreeDemo;
}

export function userId(token: string | undefined) {
  const session = token ? getDemo().logins.get(token) : undefined;
  return session && session.expires > Date.now() ? session.user : undefined;
}
export async function viewerId() {
  await connection();
  return userId((await cookies()).get(cookieName)?.value);
}
