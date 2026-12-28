import { translator } from "../spieren/kit";

/** Latijn -> Nederlands in de Hersenkoepel. */
export const t = translator({
  de: {
    "sulcus centralis": "centrale groeve", "sulcus lateralis": "zijgroeve", "tractus corticospinalis": "piramidebaan", thalamus: "thalamus",
    "corpus callosum": "hersenbalk", "sulcus temporalis superior": "bovenste slaapgroeve", hippocampus: "hippocampus", "globus pallidus": "bleke kern",
    "nucleus caudatus": "staartkern", "substantia nigra": "zwarte kern", "corpora mammillaria": "tepellichamen", "chiasma opticum": "oogzenuwkruising",
    mesencephalon: "middenhersenen", pons: "brug", cerebellum: "kleine hersenen", "nervus oculomotorius": "oogbewegingszenuw", "nervus trochlearis": "katrolzenuw",
    "nervus facialis": "aangezichtszenuw", "colliculi superiores": "bovenste heuveltjes", "foramen interventriculare": "tussenventrikelopening",
    "cisterna magna": "grote vochtruimte onder de kleine hersenen", "sinus sagittalis superior": "bovenste pijlvormige bloedgeleider",
    "arteria meningea media": "middelste hersenvliesslagader", "gyrus cinguli": "gordelwinding",
  },
  het: {
    "tentorium cerebelli": "kleinehersententje", "corpus geniculatum mediale": "binnenste knielichaam", "ventriculus lateralis": "zijventrikel",
    "ventriculus tertius": "derde ventrikel", "ventriculus quartus": "vierde ventrikel", "capsula interna": "inwendige kapsel", putamen: "putamen",
    "sella turcica": "Turkse zadel", "medulla oblongata": "verlengde merg", "foramen magnum": "achterhoofdsgat", "medulla spinalis": "ruggenmerg",
    "canalis centralis": "centrale kanaal",
  },
});
