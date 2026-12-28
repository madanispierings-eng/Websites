import type { ReactNode } from "react";
import type { BuildingArtProps } from "@/components/city/contracts";
import { getBuilding } from "@/lib/city/catalog";
import "./art.css";
import { ParametricBuilding } from "./parametric";
import { DESIGNS, SignatureBuilding } from "./signatuur";
import { Skeletmuseum } from "./skelet";

export { AcademyArt, DecorationArt } from "./academie";

export function BuildingArt({ buildingId: id, phase, style, level, golden, collection, mirrored = false, animate }: BuildingArtProps) {
  const p = { k: { m: mirrored, a: animate }, phase, style, level };
  let art: ReactNode;
  if (id === "skelet") art = <Skeletmuseum {...p} golden={golden} collection={collection} />;
  else if (id in DESIGNS) art = <SignatureBuilding {...p} id={id} />;
  else art = <ParametricBuilding {...p} id={id} districtId={getBuilding(id).districtId} />;
  return <g transform={mirrored ? "scale(-1 1)" : undefined}>{art}</g>;
}
const TOP: Record<BuildingArtProps["phase"], number> = { 1: 74, 2: 78, 3: 98, 4: 104, 5: 150 };
export function BuildingThumb({ buildingId, phase = 1, style = "klassiek", className }: { buildingId: string; phase?: BuildingArtProps["phase"]; style?: BuildingArtProps["style"]; className?: string }) {
  return <svg viewBox={`-102 ${-TOP[phase]} 204 ${TOP[phase] + 100}`} className={className} aria-hidden="true"><BuildingArt buildingId={buildingId} phase={phase} style={style} level={1} animate={false} /></svg>;
}
