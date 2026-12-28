/** Botten die in de verbindingen voorkomen; sleutel = neutraal bot-id zonder zijde. */
export const BOT = {
  occipitale: "[[Achterhoofdsbeen|Os occipitale]]", C1: "[[Eerste halswervel|Atlas]]", C2: "[[Tweede halswervel|Axis]]", C3: "C3",
  L3: "L3", L4: "L4", L5: "L5", sacrum: "[[Heiligbeen|Os sacrum]]", coccyx: "[[Staartbeen|Os coccygis]]", coxae: "[[Heupbeen|Os coxae]]",
  scapula: "[[Schouderblad|Scapula]]", clavicula: "[[Sleutelbeen|Clavicula]]", sternum: "[[Borstbeen|Sternum]]", humerus: "[[Opperarmbeen|Humerus]]",
  radius: "[[Spaakbeen|Radius]]", ulna: "[[Ellepijp|Ulna]]", "os.scaphoideum": "[[Scheepvormig been|Os scaphoideum]]", "os.lunatum": "[[Maanvormig been|Os lunatum]]",
  "os.triquetrum": "[[Driehoekig been|Os triquetrum]]", "os.pisiforme": "[[Erwtvormig been|Os pisiforme]]", "os.trapezium": "[[Groot veelhoekig been|Os trapezium]]", "os.trapezoideum": "[[Klein veelhoekig been|Os trapezoideum]]",
  "os.capitatum": "[[Hoofdvormig been|Os capitatum]]", "os.hamatum": "[[Haakvormig been|Os hamatum]]", "hand.meta.1": "[[Eerste middenhandsbeen|Os metacarpale I]]", "hand.meta.2": "[[Tweede middenhandsbeen|Os metacarpale II]]", "hand.meta.3": "[[Derde middenhandsbeen|Os metacarpale III]]",
  "hand.3.proximalis": "[[Basiskootje van de middelvinger|Phalanx proximalis III]]", "hand.3.media": "[[Middenkootje van de middelvinger|Phalanx media III]]", "hand.3.distalis": "[[Eindkootje van de middelvinger|Phalanx distalis III]]",
  femur: "[[Dijbeen|Femur]]", patella: "[[Knieschijf|Patella]]", tibia: "[[Scheenbeen|Tibia]]", fibula: "[[Kuitbeen|Fibula]]",
  talus: "[[Sprongbeen|Talus]]", calcaneus: "[[Hielbeen|Calcaneus]]", "os.naviculare": "[[Scheepvormig voetwortelbeen|Os naviculare]]", "os.cuboideum": "[[Teerlingbeen|Os cuboideum]]",
  "voet.meta.1": "[[Eerste middenvoetsbeen|Os metatarsale I]]", "voet.1.proximalis": "[[Basiskootje van de grote teen|Phalanx proximalis I]]", "voet.1.distalis": "[[Eindkootje van de grote teen|Phalanx distalis I]]",
  "voet.meta.2": "[[Tweede middenvoetsbeen|Os metatarsale II]]", parietale: "[[Wandbeen|Os parietale]]", temporale: "[[Slaapbeen|Os temporale]]",
} as const;
export type Bot = keyof typeof BOT;

export const naamVanBot = (id: string): string | null => {
  const label = (BOT as Record<string, string>)[id];
  // Midden in een zin beginnen de namen met een kleine letter.
  if (label) return label.replace(/^\[\[(.)(.*)\|(.)/, (_, a: string, b: string, c: string) => `[[${a.toLowerCase()}${b}|${c.toLowerCase()}`);
  if (/^rib\./.test(id)) return "[[een rib|costa]]";
  if (/^[CTL]\d/.test(id)) return id;
  return null;
};

/** Hoofdvormen met de reden waarom ze niet passen als je ze verkeerd kiest. */
export const VORM = {
  scharnier: ["[[Scharniergewricht|Ginglymus]]", "Een scharniergewricht heeft één dwarse as voor buigen en strekken."],
  draai: ["[[Draaigewricht|Articulatio trochoidea]]", "Een draaigewricht draait om één lengteas."],
  kogel: ["[[Kogelgewricht|Articulatio spheroidea]]", "Een kogelgewricht heeft een bolle kop en beweegt om drie assen."],
  zadel: ["[[Zadelgewricht|Articulatio sellaris]]", "Bij een zadelgewricht is elk vlak hol in de ene en bol in de andere richting."],
  ellips: ["[[Eivormig gewricht|Articulatio ellipsoidea]]", "Een eivormig gewricht heeft een ovale kop en twee hoofdassen."],
  vlak: ["[[Vlak gewricht|Articulatio plana]]", "In een vlak gewricht schuiven bijna platte vlakken kort langs elkaar."],
} as const satisfies Record<string, readonly [string, string]>;
export type Vorm = keyof typeof VORM;
