import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ user: null as { id: string } | null, role: "student", open: false }));
vi.mock("@/lib/env", () => ({ supabaseConfig: () => ({ url: "https://x.test", anonKey: "x" }) }));
vi.mock("@/lib/site", () => ({ get selectionOpen() { return state.open; }, selectionPath: "/selectie-geneeskunde-leiden" }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getUser: async () => ({ data: { user: state.user } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { role: state.role } }) }) }) }),
  }),
}));

const hidden = async (path: string) => {
  const { updateSession } = await import("@/lib/supabase/middleware");
  const r = await updateSession(new NextRequest(`https://site.test${path}`));
  return r.headers.get("x-middleware-rewrite")?.endsWith("/niet-gevonden") ?? false;
};

describe("selectie: alleen zichtbaar voor beheer tot de vrijgave", () => {
  const paths = ["/selectie-geneeskunde-leiden", "/selectie-geneeskunde-leiden/oefenen/exclusie", "/selectie-geneeskunde-leiden/toetsmodus"];
  it("hides every page from guests and students, not from admins", async () => {
    for (const p of paths) {
      Object.assign(state, { user: null, role: "admin", open: false });
      expect(await hidden(p)).toBe(true);
      Object.assign(state, { user: { id: "1" }, role: "student" });
      expect(await hidden(p)).toBe(true);
      state.role = "admin";
      expect(await hidden(p)).toBe(false);
    }
  });
  it("leaves the rest of the site alone and opens for everyone after the release", async () => {
    Object.assign(state, { user: null, open: false });
    expect(await hidden("/vakken")).toBe(false);
    state.open = true;
    expect(await hidden(paths[0])).toBe(false);
  });
});
