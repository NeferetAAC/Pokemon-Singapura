# Pokémon Singapura — Pulau Ubin prototype

An original Singapore-inspired, single-player browser RPG prototype.

## Play

Open the deployed `index.html` in a modern browser, or serve this folder locally (for example, `python -m http.server 8000`). GitHub Pages deployment can be enabled in repository Settings → Pages using the `main` branch and root folder.

**Controls:** Arrow keys/WASD to move, Shift to run, E/Enter/Space to interact, Esc to close dialogue.

## v0.1 scope

- Custom procedural pixel-art rendering (no original Nintendo game tiles or sprites bundled)
- Separate JSON maps for Ubin Village, Routes 1–4, Forest, Quarry, Chek Jawa, Abandoned Kampung, Jetty, and building interiors
- Rural kampung-style Pokémon Centre and Poké Mart
- Singapore-inspired playable characters
- NPC dialogue, connected maps, starter selection, a small demonstration battle, save/load
- First gym and ferry pass progression as an early prototype; not a finished full Pokémon game

Game data is stored in `maps/pulau-ubin/`. It uses a simple documented grid format, 32×32 logical tiles, designed for editing or eventual Tiled migration.

The art and creatures here are concept/prototype content. Pokémon and related names are trademarks of their respective owners; this is not affiliated with or endorsed by Nintendo, Game Freak, or The Pokémon Company.

## New regional wildlife (prototype)

- #013 Mynip → #014 Mynara (Lv. 18) → #015 Mynarch (Lv. 36)
- #016 Zapupai (single-stage Electric squirrel)
- Sprite assets: `assets/pokemon/regional-013-016.png`, four 64×64 transparent sprites in a row.
- Wild encounter weights: `data/encounters.json`, editable separately for each route.

## #031 Drumlion — lion-dance costume Pokémon

Drumlion is a **single-stage Fairy/Fighting** Pokémon: a shy little creature **wearing** a lion-dance head and costume, not the costume itself. Its four alternate costumes use one transparent sprite sheet (`assets/pokemon/drumlion-forms.png`): Red (standard), Gold (uncommon), Jade (rare) and Moonlit (special). See `data/drumlion.json` for form details. Form labels persist on caught Pokémon, and the sprite renderer supports them. `data/chinatown-encounters-future.json` defines **planned** Chinatown rarity and Moonlit's festival flag; Chinatown and its festival event have not yet been built, so those encounters are not yet active.

## #075 Porcelkuna — five Peranakan tile pattern forms

Porcelkuna is a **single-stage Ghost/Fairy** Pokémon, not an evolution of Tilewisp. It is the spirit that takes the place of decorative Peranakan tile patterns in Singapore's Joo Chiat and Katong heritage houses. `data/porcelkuna.json` describes its Floral, Geometric, Porcelain, Sunburst and Vine forms; `assets/pokemon/porcelkuna-forms.png` contains five transparent 48×48 pixel-art frames derived from the approved artwork. The battle sprite renderer can display each form. Joo Chiat/Katong maps and wild encounter tables do not yet exist, so it cannot currently be encountered in the playable island prototype.

## #017–#023 Granite, Hermit Crab and Pangolin families

Three new Pulau Ubin-inspired families, seven species total. Their battle sprites are transparent 64×64 pixel-art frames in `assets/pokemon/granite-hermit-pangolin-sheet.png`; Pokédex entries and evolution rules are in `data/granite-hermit-pangolin.json`.

- #017 Granibble (Rock) → #018 Granolith (Rock/Ground) at Lv. 16 → #019 Granititan (Rock/Ground) at Lv. 36
- #020 Hermip → #021 Cragermit (both Water/Rock) at Lv. 22
- #022 Panglet (Ground) → #023 Pangarmor (Ground/Steel) at Lv. 28

Wild encounter tables now include Granite Quarry (rock tiles), Chek Jawa (sand tiles), and Ubin Forest (tall grass). Evolution now updates Pokémon typing when their type changes.
