# PokeLike Lab

Protótipo em React/Vite para estudar um roguelike de Pokemon usando `pokelist.json` como Pokédex principal.

## Rodar localmente

```bash
npm install
npm run dev
```

## Checagem TypeScript

```bash
npm run typecheck
```

## Build para Vercel

```bash
npm run build
```

No Vercel, o preset pode ficar como Vite. O build command e output directory esperados sao:

- Build command: `npm run build`
- Output directory: `dist`

## Escopo atual

- Pokédex principal normalizada a partir de `pokelist.json`.
- Dados complementares ainda usam `public/pokemon-data.json` para moves, types e evolução quando disponível.
- Deploy leve: o app usa `public/pokelist.json`, JSONs auxiliares e sprites locais/URLs remotas.
- Escolha de starter, 8 mapas de ginasio, Elite Four, encontros, time, bag, badges e pokedex.
- Encontros por area com pesos de aparicao comuns, incomuns, raros e lendarios tardios.
- Moves simples vindos de `moves.json`.
- Continue Run com `localStorage`, Patch Notes proprias no menu e detalhe da Pokédex.
- Changelog proprio em `CHANGELOG.md`.
- Ideias de expansao e animacoes em `IDEAS.md`.
- Estudo de mecânicas e roadmap em `POKEMON_STUDY.md`.
