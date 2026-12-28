import { describe, expect, it } from "vitest";
import { regionAt, regionNear } from "@/lib/city/media";
import { pack } from "@/lib/city/packs/skelet";
import type { Media } from "@/lib/city/types";

const square = (id: string, x0: number, x1: number) => ({ id, area: x1 - x0, polygons: [[[x0, 0.2], [x1, 0.2], [x1, 0.8], [x0, 0.8]] as [number, number][]] });
const media = { width: 1000, height: 1000, regions: [square("links", 0.1, 0.49), square("rechts", 0.5, 0.9)] } as unknown as Media;

describe("aanwijzen op een beeld", () => {
  it("kiest in de naad tussen twee vlakken het dichtstbijzijnde", () => {
    expect(regionAt(media, 0.492, 0.5)).toBeNull();
    expect(regionNear(media, 0.492, 0.5, 12)?.id).toBe("links");
    expect(regionNear(media, 0.498, 0.5, 12)?.id).toBe("rechts");
  });
  it("laat lege ruimte buiten de marge leeg", () => {
    expect(regionNear(media, 0.05, 0.5, 12)).toBeNull();
    expect(regionNear(media, 0.492, 0.5, 0)).toBeNull();
  });
  it("een halve pixel naast de rand van een echt vlak blijft hetzelfde vlak of een vlak dat daar echt ligt", () => {
    const m = pack.media.find((x) => x.regions.some((r) => r.id === "ulna.L") && x.regions.some((r) => r.id === "radius.L"))!;
    for (const r of m.regions) for (const poly of r.polygons) for (const [x, y] of poly) {
      const at = regionNear(m, x + 0.5 / m.width, y, 4);
      expect(at, `${m.id}:${r.id}`).not.toBeNull();
    }
  });
});
