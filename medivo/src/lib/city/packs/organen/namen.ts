/** Namen bij de vlakken op de beelden, voor uitleg na een andere keuze. */
const NAMEN: Record<string, string> = {
  "o.hepar": "[[de lever|hepar]]", "o.gaster": "[[de maag|gaster]]", "o.lien": "[[de milt|lien]]", "o.pancreas": "[[de alvleesklier|pancreas]]",
  "o.duodenum": "[[de twaalfvingerige darm|duodenum]]", "o.jejunum": "[[de nuchtere darm|jejunum]]", "o.ileum": "[[de kronkeldarm|ileum]]",
  "o.ileocaecaal": "[[het gebied van de overgang van dunne naar dikke darm|regio ileocaecalis]]", "o.appendix": "[[het wormvormig aanhangsel|appendix vermiformis]]",
  "o.colon.ascendens": "[[het opstijgende deel van de dikke darm|colon ascendens]]", "o.colon.transversum": "[[het dwarse deel van de dikke darm|colon transversum]]",
  "o.colon.descendens": "[[het dalende deel van de dikke darm|colon descendens]]", "o.rectum": "[[de endeldarm|rectum]]",
  "o.vesica.fellea": "[[de galblaas|vesica biliaris]]", "o.vesica.urinaria": "[[de urineblaas|vesica urinaria]]", "o.ren": "[[een nier|ren]]",
  "o.cor": "[[het hart|cor]]", "o.bronchi": "[[de luchtwegtakken in de long|bronchi]]", "o.trachea": "[[de luchtpijp|trachea]]",
  "o.oesophagus": "[[de slokdarm|oesophagus]]", "o.ureter": "[[een urineleider|ureter]]", "o.gl.suprarenalis": "[[een bijnier|glandula suprarenalis]]",
  "o.aorta.abdominalis": "[[de buikaorta|aorta abdominalis]]", sacrum: "[[het heiligbeen|os sacrum]]", coxae: "[[het heupbeen|os coxae]]", sternum: "[[het borstbeen|sternum]]",
  "regio.epigastrica": "het gebied midden boven", "regio.umbilicalis": "het gebied rond de navel", "regio.pubica": "het gebied midden onder",
  "regio.hypochondriaca": "een gebied onder de ribbenboog", "regio.lumbalis": "een flank", "regio.inguinalis": "een lies",
};
export const naamOpBeeld = (id: string) => NAMEN[id] ?? (id.startsWith("rib.") ? "[[een rib|costa]]" : /^[CTL]\d/.test(id) ? "[[een wervel|vertebra]]" : null);
