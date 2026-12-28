# Beelden van de stad opnieuw maken

De anatomische beelden zijn eigen weergaven van BodyParts3D 4.0 (The Database Center for Life Science, CC BY 4.0). Elk beeld en
elk aantikbaar vlak komt uit dezelfde 3D-modellen, zodat vlak en beeld altijd overeenkomen.

1. Download de OBJ-bestanden en de naamlijsten van <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/> en zet ze in één map (`x/` en `y/`, plus `map.json` met bot-id naar elementbestanden).
2. Installeer `numpy numba opencv-python pillow` in een eigen omgeving.
3. Draai vanuit een lege werkmap met `media/`, met `BP3D_ROOT` en `MEDIVO_ROOT` ingesteld: `skel.py`, daarna `more.py`, daarna `pack.py`. Stap 3 vervangt `public/images/stad/anatomie/` en `src/lib/city/data/media/`.

Eigen keuzes die een anatoom moet nakijken: het staartbeen is met een vlakke snede van het heiligbeen gescheiden, ribkraakbeen
is weggelaten, gehoorbeentjes ontbreken in de bron, het colon descendens bevat ook het sigmoïd en het colon ascendens het caecum.
