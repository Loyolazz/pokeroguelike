# Ideias para melhorar o PokeLike Lab

## Sensacao visual

- Animacao de entrada dos cards de captura, como se fossem escolhas reveladas.
- Cena de batalha com sprite do jogador, inimigo, orb de ataque por tipo e impacto.
- Nuvens, mar e grama com movimento leve no fundo.
- Efeito shiny com brilho/pulso e particulas pequenas.
- Nos do mapa com pulso quando disponiveis e check quando visitados.
- Transicao de HP em passos, parecendo barra GBA.

## Mundo Pokemon

- Rotas tematicas: floresta, caverna, usina, mar, torre assombrada e liga.
- Encontros por bioma: Water no mar, Electric na usina, Ghost na torre, Rock/Ground na caverna.
- NPCs de evento: Nurse, Hiker, Fisher, Scientist, Rival e Gym Leader.
- Lendarios como eventos raros de fim de rota, nao como captura comum.
- Pokedex com "onde encontrar", linha evolutiva e marcadores de capturado/shiny.
- Professor Challenge: vencer uma run com cada starter de Kanto.

## Combate

- Sistema de turnos simples: velocidade decide quem ataca primeiro.
- Vantagem de tipo baseada no `types.json`.
- Animacoes por familia de tipo: fogo, agua, eletrico, planta, psiquico, fantasma.
- Overtime depois de muitos turnos para evitar luta infinita.
- Botao acelerar/skip animacao.
- Chefes com times definidos: Brock, Misty, Surge, Erika, Koga, Sabrina, Blaine, Giovanni, Elite Four e Rival.

## Roguelike

- Seed da run para repetir exatamente os mesmos encontros.
- Escolhas de catch salvas por node, sobrevivendo a refresh.
- Mapa gerado por camadas, garantindo captura, batalha e cura em pontos importantes.
- Itens usaveis: Potion, Max Revive, Rare Candy, Evolution Stone, X Attack.
- Itens segurados: Magnet, Miracle Seed, Poison Barb, Leftovers.
- Loja entre camadas usando coins.

## Metaprogressao

- Hall of Fame com times vencedores.
- Achievements por desafios: sem cura, sem item, mono-type, shiny team.
- Buffs permanentes por linha evolutiva, com limite por stat.
- Battle Tower desbloqueada depois de uma vitoria.
- Stages regionais: Kanto primeiro, depois Johto, Hoenn, Sinnoh e Unova.

## Cuidados para deploy

- Evitar baixar assets aleatorios de jogos oficiais para um site publico.
- Preferir sprites ja existentes no projeto para estudo local, assets autorais ou imagens com licenca aberta.
- Manter `public/` leve para o Vercel.
