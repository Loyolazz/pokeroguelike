# Estudo Pokemon para o PokeLike Lab

Este documento guia as próximas melhorias do jogo usando `pokelist.json` como fonte principal.

## Fonte principal

`pokelist.json` passa a ser a Pokédex base porque traz dados que importam para design de roguelike:

- `types`: identidade de combate e sinergia.
- `stats`: papel natural do Pokémon, como atacante rápido, tanque ou suporte.
- `damage_taken`: fraquezas, resistências e imunidades já calculadas.
- `generation`: libera progressão por região e Battle Tower.
- `habitat`: permite encontros por bioma.
- `is_legendary` e `is_mythical`: permite tratar lendários como eventos raros.
- `abilities`: base para passivas e traits futuras.
- `sprite_url` e `shiny_sprite_url`: sprites principais para a Pokédex nacional.

## Combate

Prioridade de implementação:

1. Vantagem de tipo: golpes fortes, resistidos e imunidades devem pesar no dano e na chance de vitória.
2. STAB: golpe do mesmo tipo do usuário recebe bônus.
3. Speed: define quem começa e quem ataca mais vezes em lutas longas.
4. Papel por stats: Attack/Sp. Attack favorecem dano, Defense/Sp. Defense seguram dano, HP segura troca.
5. Abilities simples: uma passiva por Pokémon, escolhida da lista do `pokelist.json`.

Regras boas para o protótipo:

- Imunidade nunca deve travar a luta: usar dano mínimo para manter o roguelike fluido.
- Super efetivo deve ser visível no replay.
- Chefes devem ter cobertura contra fraquezas óbvias.
- O time do jogador deve ser recompensado por montar combinações, não só por level.

## Encontros

Usar `habitat`, `types`, `generation`, BST e flags especiais:

- Early: Pokémon comuns, BST baixo/médio, sem lendários.
- Middle: evoluções intermediárias, tipos de cobertura e raros controlados.
- Late: formas fortes, pseudo-lendários, lendários/míticos como eventos.
- Biomas: Water em mar/lago, Electric em usina, Ghost em torre, Rock/Ground em caverna, Grass/Bug em floresta.

## Progressão

Modelo recomendado:

- Kanto run: 8 ginásios, Elite Four e Champion.
- Battle Tower: estágios por geração usando `generation`.
- Pokédex nacional: o jogador vê tudo, mas o modo atual decide o que pode aparecer.
- Lendários: aparecem como node especial ou recompensa de boss, não como encontro comum.

## Itens e Sinergias

Itens devem reforçar escolhas:

- Type boosters: melhoram golpes do tipo certo.
- Defensive items: seguram Pokémon frágeis.
- Evolution items: aceleram linhas evolutivas.
- Shiny/charm items: metaprogressão e coleção.

## Próximos passos

- Separar pools de encontro por bioma usando `habitat`.
- Criar passivas simples para abilities comuns.
- Melhorar IA de chefe escolhendo moves de cobertura.
- Mostrar na Pokédex fraquezas e resistências vindas de `damage_taken`.
- Adicionar filtro por geração, habitat, lendário e mítico.
