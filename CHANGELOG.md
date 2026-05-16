# PokeLike Lab Patch Notes

## v0.11.0 - No-Spoiler Duel Engine

- Reworked battles into a turn simulation using Speed, STAB, effectiveness, held items, and simple ability bonuses.
- Removed early Victory/Defeat/chance spoilers from the battle modal.
- Added replay support for Shell Bell healing and Focus Sash survival moments.
- Result text now appears only after the last Pokémon falls or the duel reaches a resistance judgment.

## v0.10.0 - National Pokedex Source

- Switched the main Pokémon source to `pokelist.json`.
- Added normalization for generation, habitat, abilities, legendary/mythical flags, stats, damage table, and remote sprites.
- Battle type effectiveness now prefers `damage_taken` from `pokelist.json`.
- The Pokédex now shows the full normalized list instead of only the old Gen 1 JSON.

## v0.9.0 - Type Matchup Duels

- Added type advantage, resistance, and immunity calculations to duels.
- Added STAB, defensive weaknesses, and held-item influence to battle power.
- Added battle replay messages for super effective, resisted, and neutral hits.
- Changed battle modals so Victory/Defeat only appear after the replay finishes.

## v0.8.0 - Item Choice Polish

- Added three-card item choice screens for item nodes.
- Added held-item equip, swap, remove, and keep-in-bag flows.
- Changed shiny nodes into a single centered special encounter.
- Polished the battle lineup into two darker team panels with green battle cells.

## v0.7.0 - Live Battle Replay

- Added animated battle playback with turn-by-turn HP changes.
- Added automatic active Pokémon switching when a Pokémon faints.
- Added large HP bars inside the battle arena.
- Added live battle ticker plus speed and skip controls.

## v0.6.0 - Gym Journey Update

- Changed the main run into 8 gym maps, each ending with its own leader.
- Added direct Elite Four + Champion progression after the 8th badge.
- Added area-based encounter pools with friendly weighted rates.
- Remodeled map node icons, boss labels, gym themes, and badge display.

## v0.5.0 - Video Polish Pass

- Added map area themes inspired by the reference video: forest, cave, gym, ice, and champion.
- Added retro node tooltips for clearer route decisions.
- Added a compact team strip to catch and swap screens.
- Added battle lineups for both teams.
- Added battle round, speed-up, and overtime banners.
- Added more item-node rewards for Max Revive, Rare Candy, and Evolution Stone.

## v0.4.0 - Lab Tower Update

- Added a lightweight Battle Tower mode with five staged regions.
- Added Hall of Fame entries saved locally after completed runs.
- Added achievements for catches, shinies, badges, complete teams, clears, and type challenges.
- Added type traits based on active team composition.
- Added permanent stat buff rewards after winning runs.

## v0.3.0 - Persistence Update

- Added saved runs with local continue support.
- Added cached encounter choices per map node so refreshes keep the same options.
- Added caught and shiny markers in the Pokédex.
- Added a dedicated shiny node.
- Added a local Privacy page.

## v0.2.0 - Items & Evolution Update

- Added Max Revive, Rare Candy, and Evolution Stone.
- Added mid-run evolution support for Gen 1 evolution chains.
- Added richer item rewards from route item nodes and bosses.

## v0.1.0 - First Study Build

- Built the app in React + TypeScript with Vite.
- Added Gen 1 data loading from local assets.
- Added starter select, map nodes, catch choices, simple battles, bag, badges, Pokédex detail, and retro animations.
