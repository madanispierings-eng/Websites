import { selectionPath } from "@/lib/site";

/** What the menu needs to know in the browser; only sent to someone who can choose between universities. */
export type Environment = {
  current: string | null;
  list: { key: string; label: string; name: string; path: string; hidden: boolean }[];
  /** Which university a course belongs to (course slug → key). */
  courses: Record<string, string>;
};

/** The university of the page you are on; on general pages the one you chose, and none on the main screen where you choose. */
export function activeUniversity(env: Environment, pathname: string) {
  if (pathname === "/") return null;
  const course = pathname.match(/^\/vakken\/([^/]+)/)?.[1];
  const key =
    (course && env.courses[course]) ||
    env.list.find((u) => pathname === u.path || pathname === `/universiteit/${u.key}`)?.key ||
    (pathname.startsWith(selectionPath) ? "leiden" : env.current);
  return env.list.find((u) => u.key === key) ?? null;
}
