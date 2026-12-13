import { getDemo } from "@/server/demo/store";

export interface RealtimeProvider {
  version(user: string): number;
  publish(user: string): void;
}
export const realtime: RealtimeProvider = {
  version: (user) => getDemo().versions.get(user) ?? 0,
  publish(user) {
    getDemo().versions.set(user, this.version(user) + 1);
  },
};
