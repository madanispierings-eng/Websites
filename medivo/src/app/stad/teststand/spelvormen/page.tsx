import { fixtureMedia, fixtureRegionNames, fixtures } from "@/lib/city/fixtures";
import { ModeLab } from "./ModeLab";

export const metadata = { title: "Spelvormenlab", robots: { index: false, follow: false } };

export default function Page() {
  return <ModeLab fixtures={fixtures} media={fixtureMedia} names={fixtureRegionNames} />;
}
