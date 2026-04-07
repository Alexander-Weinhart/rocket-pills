Research notes for the editable SVG medication library.

What I used:
- FDA SPL shape terminology for the solid-dose shape catalog.
- FDA SPL color terminology for the supported color vocabulary.
- DailyMed imprint metadata for future runtime overlay work.
- FDA and MedlinePlus dosage-form references to keep non-solid silhouettes medically legible.
- Representative product/device photos for current common packaging language.

Design translations:
- Medication-specific pill depictions were removed in favor of one neutral asset per official FDA SPL shape.
- Each shape uses one single-color style chosen from the FDA SPL acceptable color vocabulary, with only subtle highlight/shadow treatment.
- Imprints, scores, and logos were intentionally omitted because FDA SPL shape definitions exclude embossing, scoring, debossing, and internal cut-outs.
- Syrup / suspension / solution: rendered as medicine bottles rather than cups or packets, with suspension getting a visibly cloudier fill.
- Ointment / cream / gel: rendered as squeeze tubes because that is the most recognizable patient-facing package.
- Drops: rendered as a small ophthalmic-style squeeze bottle inspired by common eye-drop packaging.
- Injection family: split into autoinjector, pen injector, prefilled syringe, and vial-with-puncture-cap because those are distinct patient-facing objects.
- Patch: rendered as a rounded square with a layered adhesive feel and soft gradient corners.
- Powder: rendered as a small textured mound instead of a packet, per request.

Representative sources:
- FDA SPL Shape monograph:
  https://www.fda.gov/drugs/data-standards-manual-monographs/data-standards-manual-monographs-spl-shape-drugs
- FDA SPL Color monograph:
  https://www.fda.gov/drugs/data-standards-manual-monographs/data-standards-manual-monographs-spl-color
- FDA SPL Color acceptable terms:
  https://www.fda.gov/industry/structured-product-labeling-resources/spl-color
- DailyMed imprint API:
  https://dailymed.nlm.nih.gov/dailymed/webservices-help/v1/ndc_imprintdata_api.cfm
- MedlinePlus on eye-drop dosage handling and bottle use:
  https://medlineplus.gov/ency/patientinstructions/000661.htm
- FDA dosage-form and drug-product reference materials:
  https://www.fda.gov/drugs
- EpiPen autoinjector product visuals:
  https://www.epipen.com/
- Prefilled syringe and pen-style injector visuals from current drug-device product pages:
  https://www.novonordisk-us.com/
  https://www.pfizer.com/

Inference note:
- Several non-solid SVGs intentionally generalize across brands. Where source material showed multiple manufacturer-specific looks, the asset here uses the shared silhouette and avoids brand trade dress.
