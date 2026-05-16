import { useEffect, useMemo, useState, type CSSProperties, type Dispatch, type ReactNode, type SetStateAction } from "react";

type StatKey = "HP" | "Attack" | "Defense" | "Sp. Attack" | "Sp. Defense" | "Speed";
type Mode = "normal" | "nuzlocke";
type Screen = "menu" | "run" | "finished";
type NodeType = "start" | "wild" | "shiny" | "trainer" | "item" | "rest" | "boss";
type RunKind = "kanto" | "tower";
type RunPhase = "gym" | "elite";

type LocalizedName = {
  english: string;
  japanese?: string;
  chinese?: string;
  french?: string;
};

type BaseStats = Record<StatKey, number>;

type EvolutionData = {
  prev?: [string, string];
  next?: Array<[string, string]>;
};

type PokedexPokemon = {
  id: number;
  name: LocalizedName;
  type: string[];
  base: BaseStats;
  species: string;
  description: string;
  evolution?: EvolutionData;
  generation?: string;
  isLegendary?: boolean;
  isMythical?: boolean;
  habitat?: string;
  height?: number;
  weight?: number;
  abilities?: string[];
  damageTaken?: Record<string, number>;
  spriteUrl?: string;
  shinySpriteUrl?: string;
};

type PokeListPokemon = {
  id: number;
  name: string;
  category: string;
  generation: string;
  is_legendary: boolean;
  is_mythical: boolean;
  types: string[];
  height: number;
  weight: number;
  habitat: string;
  evolves_from: string;
  description: string;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    special_attack: number;
    special_defense: number;
    speed: number;
  };
  damage_taken: Record<string, number>;
  abilities: string[];
  cry_url?: string;
  shiny_sprite_url?: string;
  sprite_url?: string;
};

type Move = {
  id: string;
  name: LocalizedName;
  type: string;
  category: string;
  pp: string;
  power: string;
  accuracy: string;
};

type TypeData = {
  english: string;
  effective: string[];
  ineffective: string[];
  no_effect: string[];
};

type RuntimePokemon = {
  uid: string;
  id: number;
  name: string;
  species: string;
  description: string;
  types: string[];
  base: BaseStats;
  level: number;
  stats: BaseStats;
  maxHp: number;
  hp: number;
  shiny: boolean;
  move: Move;
  heldItem?: string;
  generation?: string;
  isLegendary?: boolean;
  isMythical?: boolean;
  habitat?: string;
  abilities?: string[];
  damageTaken?: Record<string, number>;
  spriteUrl?: string;
  shinySpriteUrl?: string;
};

type RouteNodeData = {
  id: string;
  row: number;
  x: number;
  type: NodeType;
  label: string;
};

type GymProfile = {
  city: string;
  leader: string;
  badge: string;
  type: string;
  theme: string;
  encounterTypes: string[];
  teamIds: number[];
};

type EliteProfile = {
  title: string;
  trainer: string;
  type: string;
  theme: string;
  teamIds: number[];
};

type BagState = {
  potion: number;
  ball: number;
  coin: number;
  maxRevive: number;
  rareCandy: number;
  evolutionStone: number;
  heldItems: string[];
};

type RewardItem = {
  id: string;
  name: string;
  icon: string;
  kind: "consumable" | "held";
  description: string;
};

type EncounterModal = { type: "encounter"; nodeId: string; options: RuntimePokemon[] };
type ReleaseModal = { type: "release"; nodeId?: string; incoming: RuntimePokemon };
type ItemChoiceModal = { type: "itemChoice"; nodeId: string; options: RewardItem[] };
type ItemEquipModal = { type: "itemEquip"; nodeId?: string; itemId: string; source: "choice" | "bag"; previousOptions?: RewardItem[] };
type HeldBagModal = { type: "heldBag" };
type BattleSide = "player" | "enemy";
type BattleEvent =
  | { kind: "message"; text: string }
  | { kind: "hit"; attacker: BattleSide; target: BattleSide; targetIndex: number; damage: number; text: string; effectiveness?: number }
  | { kind: "heal"; side: BattleSide; targetIndex: number; amount: number; text: string }
  | { kind: "faint"; side: BattleSide; targetIndex: number; text: string }
  | { kind: "switch"; side: BattleSide; fromIndex: number; toIndex: number; text: string };
type BattleModal = {
  type: "battle";
  won: boolean;
  enemy: RuntimePokemon;
  enemyTeam: RuntimePokemon[];
  playerTeamBefore: RuntimePokemon[];
  playerTeamAfter: RuntimePokemon[];
  enemyTeamBefore: RuntimePokemon[];
  enemyTeamAfter: RuntimePokemon[];
  events: BattleEvent[];
  node: RouteNodeData;
  nodeLabel: string;
  opponentName: string;
  rewards: string[];
  typeNotes: string[];
  chance: number;
  rounds: number;
  speed: number;
  overtime: boolean;
};
type MessageModal = { type: "message"; title: string; body: string[]; rewards?: string[] };
type PokedexModalState = { type: "pokedex" };
type PokedexDetailModalState = { type: "pokedexDetail"; pokemonId: number };
type PatchNotesModalState = { type: "patchNotes" };
type HallOfFameModalState = { type: "hallOfFame" };
type AchievementsModalState = { type: "achievements" };
type SettingsModalState = { type: "settings" };
type PrivacyModalState = { type: "privacy" };
type BattleTowerModalState = { type: "battleTower" };
type ModalState =
  | EncounterModal
  | ReleaseModal
  | ItemChoiceModal
  | ItemEquipModal
  | HeldBagModal
  | BattleModal
  | MessageModal
  | PokedexModalState
  | PokedexDetailModalState
  | PatchNotesModalState
  | HallOfFameModalState
  | AchievementsModalState
  | SettingsModalState
  | PrivacyModalState
  | BattleTowerModalState
  | null;

type SettingsState = {
  darkMode: boolean;
  autoSkip: boolean;
};

type HallOfFameEntry = {
  id: string;
  date: string;
  mode: Mode;
  runKind: RunKind;
  runPhase: RunPhase;
  mapIndex: number;
  towerStage: number;
  badges: number;
  team: RuntimePokemon[];
};

type ProgressState = {
  caughtIds: number[];
  shinyIds: number[];
  achievements: string[];
  hallOfFame: HallOfFameEntry[];
  buffs: Record<string, Partial<Record<StatKey, number>>>;
};

type GameState = {
  screen: Screen;
  mode: Mode;
  runKind: RunKind;
  runPhase: RunPhase;
  mapIndex: number;
  eliteStage: number;
  towerStage: number;
  seed: string;
  starterId: number;
  routeRow: number;
  completedNodes: string[];
  encounterCache: Record<string, RuntimePokemon[]>;
  team: RuntimePokemon[];
  bag: BagState;
  badges: number;
  log: string[];
  modal: ModalState;
  pokedexQuery: string;
  pokedexType: string;
  pokedexShinyPreview: boolean;
  activeTeamIndex: number;
  eventCount: number;
  lastNodeId: string;
  savedRunAvailable: boolean;
  settings: SettingsState;
  progress: ProgressState;
};

type DbState = {
  pokemon: PokedexPokemon[];
  moves: Move[];
  types: TypeData[];
  source: string;
};

type PatchNote = {
  version: string;
  title: string;
  date: string;
  items: string[];
};

type TypeMatchup = {
  attacker: RuntimePokemon;
  defender: RuntimePokemon;
  moveType: string;
  effectiveness: number;
};

type DuelResult = {
  won: boolean;
  playerTeamAfter: RuntimePokemon[];
  enemyTeamAfter: RuntimePokemon[];
  events: BattleEvent[];
  rounds: number;
  speed: number;
  overtime: boolean;
};

type GameActions = {
  selectMode(mode: Mode): void;
  selectStarter(starterId: number): void;
  continueRun(): void;
  startRun(starterId: number, mode: Mode): void;
  resetToMenu(): void;
  selectTeam(activeTeamIndex: number): void;
  openPokedex(): void;
  openPokedexDetail(pokemonId: number): void;
  backToPokedex(): void;
  togglePokedexShiny(): void;
  openPatchNotes(): void;
  openHallOfFame(): void;
  openAchievements(): void;
  openSettings(): void;
  openPrivacy(): void;
  openBattleTower(): void;
  openHeldBag(): void;
  startBattleTower(stage: number): void;
  toggleDarkMode(): void;
  toggleAutoSkip(): void;
  closeModal(): void;
  setPokedexQuery(pokedexQuery: string): void;
  setPokedexType(pokedexType: string): void;
  enterNode(nodeId: string): void;
  chooseEncounter(index: number): void;
  skipEncounter(): void;
  chooseItemReward(index: number): void;
  skipItemReward(): void;
  keepItemInBag(): void;
  cancelItemEquip(): void;
  equipPendingItem(teamIndex: number): void;
  removeHeldItem(teamIndex: number): void;
  openEquipBagItem(itemIndex: number): void;
  releaseForIncoming(index: number): void;
  keepTeam(): void;
  usePotion(): void;
  useMaxRevive(): void;
  useRareCandy(): void;
  useEvolutionStone(): void;
  shareRun(): void;
};

const DATA_ROOT = "/pokemon-data.json";
const POKELIST_ROOT = "/pokelist.json";
const STORAGE_KEY = "pokelike-lab-run-v1";
const PROGRESS_STORAGE_KEY = "pokelike-lab-progress-v1";
const SETTINGS_STORAGE_KEY = "pokelike-lab-settings-v1";
const GEN_ONE_MAX = 151;
const STARTER_IDS = [1, 4, 7, 25];
const WILD_STARTER_BLOCKLIST = new Set<number>([1, 4, 7]);

const STAT_KEYS: StatKey[] = ["HP", "Attack", "Defense", "Sp. Attack", "Sp. Defense", "Speed"];
const CARD_STATS: Array<[StatKey, string]> = [
  ["Attack", "ATK"],
  ["Defense", "DEF"],
  ["Sp. Attack", "SP.A"],
  ["Sp. Defense", "SP.D"],
  ["Speed", "SPD"]
];

const GYM_ROUTE: RouteNodeData[] = [
  { id: "start", row: 0, x: 50, type: "start", label: "Inicio" },
  { id: "r1-wild", row: 1, x: 26, type: "wild", label: "Captura" },
  { id: "r1-item", row: 1, x: 74, type: "item", label: "Item" },
  { id: "r2-trainer", row: 2, x: 18, type: "trainer", label: "Treino" },
  { id: "r2-wild", row: 2, x: 50, type: "wild", label: "Captura" },
  { id: "r2-rest", row: 2, x: 78, type: "rest", label: "Cura" },
  { id: "r3-item", row: 3, x: 24, type: "item", label: "Item" },
  { id: "r3-trainer", row: 3, x: 52, type: "trainer", label: "Treino" },
  { id: "r3-wild", row: 3, x: 80, type: "wild", label: "Captura" },
  { id: "r4-wild-a", row: 4, x: 22, type: "wild", label: "Captura" },
  { id: "r4-shiny", row: 4, x: 50, type: "shiny", label: "Shiny" },
  { id: "r4-rest", row: 4, x: 78, type: "rest", label: "Cura" },
  { id: "r5-trainer", row: 5, x: 20, type: "trainer", label: "Treino" },
  { id: "r5-item", row: 5, x: 50, type: "item", label: "Item" },
  { id: "r5-wild", row: 5, x: 80, type: "wild", label: "Captura" },
  { id: "r6-rest", row: 6, x: 26, type: "rest", label: "Cura" },
  { id: "r6-trainer", row: 6, x: 50, type: "trainer", label: "Treino" },
  { id: "r6-wild", row: 6, x: 74, type: "wild", label: "Captura" },
  { id: "r7-gym", row: 7, x: 50, type: "boss", label: "Ginasio" }
];

const ELITE_ROUTE: RouteNodeData[] = [
  { id: "start", row: 0, x: 50, type: "start", label: "Portao" },
  { id: "elite-1", row: 1, x: 50, type: "boss", label: "Elite 1" },
  { id: "elite-2", row: 2, x: 50, type: "boss", label: "Elite 2" },
  { id: "elite-3", row: 3, x: 50, type: "boss", label: "Elite 3" },
  { id: "elite-4", row: 4, x: 50, type: "boss", label: "Elite 4" },
  { id: "champion", row: 5, x: 50, type: "boss", label: "Champion" }
];

const NODE_META: Record<NodeType, { icon: string; title: string }> = {
  start: { icon: "GO", title: "Inicio" },
  wild: { icon: "PK", title: "Pokemon selvagem" },
  shiny: { icon: "*", title: "Shiny node" },
  trainer: { icon: "VS", title: "Treinador" },
  item: { icon: "IT", title: "Item" },
  rest: { icon: "HP", title: "Centro" },
  boss: { icon: "GYM", title: "Batalha chefe" }
};

const TYPE_FILTERS = ["all", "Normal", "Fire", "Water", "Grass", "Electric", "Ice", "Fighting", "Poison", "Ground", "Flying", "Psychic", "Bug", "Rock", "Ghost", "Dragon", "Dark", "Steel", "Fairy"];
const MAX_GYM_MAPS = 8;

const GYM_MAPS: GymProfile[] = [
  { city: "Pewter", leader: "Brock", badge: "Boulder", type: "Rock", theme: "cave", encounterTypes: ["Rock", "Ground", "Normal"], teamIds: [74, 95] },
  { city: "Cerulean", leader: "Misty", badge: "Cascade", type: "Water", theme: "water", encounterTypes: ["Water", "Grass", "Bug"], teamIds: [120, 121] },
  { city: "Vermilion", leader: "Lt. Surge", badge: "Thunder", type: "Electric", theme: "gym", encounterTypes: ["Electric", "Normal", "Flying"], teamIds: [100, 25, 26] },
  { city: "Celadon", leader: "Erika", badge: "Rainbow", type: "Grass", theme: "forest", encounterTypes: ["Grass", "Poison", "Bug"], teamIds: [69, 70, 45] },
  { city: "Fuchsia", leader: "Koga", badge: "Soul", type: "Poison", theme: "marsh", encounterTypes: ["Poison", "Bug", "Ground"], teamIds: [109, 89, 110] },
  { city: "Saffron", leader: "Sabrina", badge: "Marsh", type: "Psychic", theme: "psychic", encounterTypes: ["Psychic", "Ghost", "Normal"], teamIds: [63, 64, 65] },
  { city: "Cinnabar", leader: "Blaine", badge: "Volcano", type: "Fire", theme: "volcano", encounterTypes: ["Fire", "Rock", "Poison"], teamIds: [58, 77, 59] },
  { city: "Viridian", leader: "Giovanni", badge: "Earth", type: "Ground", theme: "champion", encounterTypes: ["Ground", "Rock", "Poison"], teamIds: [50, 51, 111, 112] }
];

const ELITE_FOUR: EliteProfile[] = [
  { title: "Elite Four I", trainer: "Lorelei", type: "Ice", theme: "ice", teamIds: [87, 91, 80, 124, 131] },
  { title: "Elite Four II", trainer: "Bruno", type: "Fighting", theme: "cave", teamIds: [95, 107, 106, 68] },
  { title: "Elite Four III", trainer: "Agatha", type: "Ghost", theme: "psychic", teamIds: [94, 42, 24, 93] },
  { title: "Elite Four IV", trainer: "Lance", type: "Dragon", theme: "champion", teamIds: [130, 142, 148, 149] },
  { title: "Champion", trainer: "Rival", type: "Mixed", theme: "champion", teamIds: [18, 65, 112, 103, 59, 9] }
];

const PATCH_NOTES: PatchNote[] = [
  {
    version: "v0.11.0",
    title: "No-Spoiler Duel Engine",
    date: "2026-05-16",
    items: [
      "Duelos agora simulam turnos reais com speed, STAB, efetividade, abilities simples e held items.",
      "A tela nao mostra Vitoria/Derrota, chance ou recompensa ao entrar na batalha.",
      "HP cai golpe a golpe, Shell Bell cura durante o replay e Focus Sash segura nocaute quando aplicavel.",
      "Resultado so aparece depois que o ultimo Pokémon cai ou a luta chega ao julgamento por resistencia."
    ]
  },
  {
    version: "v0.10.0",
    title: "National Pokedex Source",
    date: "2026-05-16",
    items: [
      "pokelist.json virou a fonte principal de Pokémon do projeto.",
      "Pokédex agora usa dados normalizados com geração, habitat, abilities, lendário/mítico e sprites remotos.",
      "Tabela damage_taken do pokelist passou a alimentar vantagens e resistências nos duelos.",
      "Moves agora podem vir da lista completa, abrindo espaço para Pokémon de todos os tipos."
    ]
  },
  {
    version: "v0.9.0",
    title: "Type Matchup Duels",
    date: "2026-05-16",
    items: [
      "Duelos agora consideram vantagem, resistencia e imunidade de tipos.",
      "STAB, fraquezas defensivas e held items entram no calculo de poder da batalha.",
      "Golpes no replay mostram mensagens como Super efetivo, Pouco efetivo e Dano neutro.",
      "Modal de batalha so mostra Vitoria ou Derrota depois que o ultimo turno termina."
    ]
  },
  {
    version: "v0.8.0",
    title: "Item Choice Polish",
    date: "2026-05-14",
    items: [
      "Item nodes agora mostram tres cartas de recompensa antes de escolher.",
      "Held items podem ser equipados, trocados, removidos ou guardados na bag.",
      "Shiny node usa encontro unico centralizado, com chamada especial de captura.",
      "Lineup de batalha recebeu visual em duas colunas com cells verdes estilo batalha."
    ]
  },
  {
    version: "v0.7.0",
    title: "Live Battle Replay",
    date: "2026-05-14",
    items: [
      "Tela de batalha agora reproduz os turnos com HP descendo em tempo real.",
      "Pokémon ativos trocam automaticamente quando alguem cai.",
      "Arena mostra HP grande dos dois lados, mensagem do golpe e atacante da vez.",
      "Adicionado controle para acelerar ou pular direto para o resultado."
    ]
  },
  {
    version: "v0.6.0",
    title: "Gym Journey Update",
    date: "2026-05-14",
    items: [
      "Run principal agora tem 8 mapas, cada um terminando em um lider de ginasio.",
      "Depois da oitava badge, a run entra direto na Elite Four + Champion.",
      "Encontros selvagens usam pools por area e raridade, com taxas mais amigaveis.",
      "Icones do mapa, labels de boss e temas visuais foram remodelados."
    ]
  },
  {
    version: "v0.5.0",
    title: "Video Polish Pass",
    date: "2026-05-14",
    items: [
      "Mapa ganhou temas visuais por trecho, inspirado nas areas do video.",
      "Nodes agora exibem tooltip retro e ficam mais legiveis durante a escolha.",
      "Tela de captura mostra a barra compacta do time antes da decisao.",
      "Batalhas exibem lineup dos dois lados, rounds estimados, speed-up e overtime."
    ]
  },
  {
    version: "v0.4.0",
    title: "Lab Tower Update",
    date: "2026-05-14",
    items: [
      "Battle Tower simples com cinco stages desbloqueados pelo Hall of Fame.",
      "Traits por tipo aparecem no mapa e influenciam a forca do time.",
      "Hall of Fame e achievements persistem no navegador.",
      "Buffs de metaprogressao sao ganhos ao concluir uma run."
    ]
  },
  {
    version: "v0.3.0",
    title: "Run Persistence Update",
    date: "2026-05-14",
    items: [
      "Runs continuam apos refresh com cache de encontros por node.",
      "Pokédex marca capturados e shinies, incluindo lendarios.",
      "Shiny node dedicado adiciona escolhas brilhantes garantidas.",
      "Privacy page local adicionada no menu."
    ]
  },
  {
    version: "v0.2.0",
    title: "Items & Evolution Update",
    date: "2026-05-14",
    items: [
      "Max Revive, Rare Candy e Evolution Stone adicionados a bag.",
      "Evolucao de Pokémon durante a run quando ha proxima forma.",
      "Chefes e itens agora entregam recompensas mais variadas."
    ]
  },
  {
    version: "v0.1.0",
    title: "First Study Build",
    date: "2026-05-14",
    items: ["React + TypeScript, dados Gen 1, mapa roguelike, capturas, batalhas, Pokédex e animacoes retro."]
  }
];

const ACHIEVEMENTS = [
  { id: "first-catch", title: "First Catch", description: "Capture qualquer Pokémon." },
  { id: "first-shiny", title: "Shiny Spark", description: "Capture um Pokémon shiny." },
  { id: "first-badge", title: "Badge Case", description: "Ganhe sua primeira badge." },
  { id: "eight-badges", title: "Road to Indigo", description: "Ganhe as 8 badges da jornada." },
  { id: "elite-clear", title: "Elite Breaker", description: "Passe pela Elite Four e vença o Champion." },
  { id: "full-team", title: "Full Party", description: "Monte um time com seis Pokémon." },
  { id: "kanto-clear", title: "Kanto Lab Champion", description: "Conclua uma run Kanto." },
  { id: "tower-clear", title: "Tower Climber", description: "Conclua uma run Battle Tower." },
  { id: "mono-type", title: "Type Supremacy", description: "Tenha quatro Pokémon compartilhando um tipo." },
  { id: "shiny-team", title: "Shiny Squad", description: "Tenha três shinies no mesmo time." }
];

const BATTLE_TOWER_STAGES = ["Kanto", "Johto", "Hoenn", "Sinnoh", "Unova"];

const ITEM_CATALOG: RewardItem[] = [
  { id: "focus-sash", name: "Focus Sash", icon: "SASH", kind: "held", description: "If at full HP, survives any hit with 1 HP." },
  { id: "miracle-seed", name: "Miracle Seed", icon: "SEED", kind: "held", description: "+50% Grass move damage." },
  { id: "choice-band", name: "Choice Band", icon: "BAND", kind: "held", description: "+40% physical damage, -20% DEF." },
  { id: "shell-bell", name: "Shell Bell", icon: "BELL", kind: "held", description: "Heals after dealing damage." },
  { id: "twisted-spoon", name: "Twisted Spoon", icon: "SPN", kind: "held", description: "+50% Psychic move damage." },
  { id: "magnet", name: "Magnet", icon: "MAG", kind: "held", description: "+50% Electric move damage." },
  { id: "hard-stone", name: "Hard Stone", icon: "ROCK", kind: "held", description: "+50% Rock move damage." },
  { id: "mystic-water", name: "Mystic Water", icon: "WTR", kind: "held", description: "+50% Water move damage." },
  { id: "poison-barb", name: "Poison Barb", icon: "BARB", kind: "held", description: "+50% Poison move damage." },
  { id: "max-revive", name: "Max Revive", icon: "REV", kind: "consumable", description: "Adds 1 Max Revive to the bag." },
  { id: "rare-candy", name: "Rare Candy", icon: "CNDY", kind: "consumable", description: "Adds 1 Rare Candy to the bag." },
  { id: "evolution-stone", name: "Evolution Stone", icon: "EVO", kind: "consumable", description: "Adds 1 Evolution Stone to the bag." },
  { id: "potion-pack", name: "Potion Pack", icon: "POT", kind: "consumable", description: "Adds 2 Potions to the bag." },
  { id: "ball-pack", name: "Ball Pack", icon: "BALL", kind: "consumable", description: "Adds 3 Balls to the bag." }
];

const defaultProgress = (): ProgressState => ({
  caughtIds: [],
  shinyIds: [],
  achievements: [],
  hallOfFame: [],
  buffs: {}
});

const defaultSettings = (): SettingsState => ({
  darkMode: false,
  autoSkip: false
});

const createInitialRunState = (): GameState => ({
  screen: "menu",
  mode: "normal",
  runKind: "kanto",
  runPhase: "gym",
  mapIndex: 1,
  eliteStage: 1,
  towerStage: 1,
  seed: makeSeed(),
  starterId: 4,
  routeRow: 1,
  completedNodes: ["start"],
  encounterCache: {},
  team: [],
  bag: {
    potion: 2,
    ball: 3,
    coin: 120,
    maxRevive: 0,
    rareCandy: 0,
    evolutionStone: 0,
    heldItems: []
  },
  badges: 0,
  log: ["pokelist.json carregado como Pokédex principal."],
  modal: null,
  pokedexQuery: "",
  pokedexType: "all",
  pokedexShinyPreview: false,
  activeTeamIndex: 0,
  eventCount: 0,
  lastNodeId: "start",
  savedRunAvailable: false,
  settings: readSettings(),
  progress: readProgress()
});

export default function App() {
  const [db, setDb] = useState<DbState>({ pokemon: [], moves: [], types: [], source: "pokelist.json" });
  const [loadError, setLoadError] = useState("");
  const [game, setGame] = useState<GameState>(() => ({
    ...createInitialRunState(),
    savedRunAvailable: Boolean(readSavedRun())
  }));

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [pokelist, legacyPokedex, moves, types] = await Promise.all([
          fetch(POKELIST_ROOT).then((response) => response.json() as Promise<PokeListPokemon[]>),
          fetch(`${DATA_ROOT}/pokedex.json`).then((response) => response.json() as Promise<PokedexPokemon[]>),
          fetch(`${DATA_ROOT}/moves.json`).then((response) => response.json() as Promise<Move[]>),
          fetch(`${DATA_ROOT}/types.json`).then((response) => response.json() as Promise<TypeData[]>)
        ]);

        if (ignore) return;
        const pokemon = normalizePokeList(pokelist, legacyPokedex);
        setDb({
          pokemon,
          moves: moves.filter((move) => {
            const power = Number(move.power);
            return Number.isFinite(power) && power > 0;
          }),
          types,
          source: "pokelist.json"
        });
      } catch (error) {
        if (!ignore) setLoadError(error instanceof Error ? error.message : "Erro desconhecido");
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = game.settings.darkMode ? "dark" : "light";
  }, [game.settings.darkMode]);

  useEffect(() => {
    if (game.screen === "run" && game.team.length) {
      writeSavedRun(game);
      if (!game.savedRunAvailable) {
        setGame((draft) => ({ ...draft, savedRunAvailable: true }));
      }
      return;
    }

    if (game.screen === "finished") {
      clearSavedRun();
    }

    writeProgress(game.progress);
    writeSettings(game.settings);
  }, [game]);

  const actions = useMemo(() => makeActions(db, setGame), [db]);

  if (loadError) {
    return (
      <PageShell>
        <main className="loading-panel pixel-panel">
          <p>Falha ao carregar os dados locais.</p>
          <p className="tiny">{loadError}</p>
        </main>
      </PageShell>
    );
  }

  if (!db.pokemon.length || !db.moves.length) {
    return (
      <PageShell>
        <main className="loading-panel pixel-panel">
          <p>Carregando dados locais...</p>
        </main>
      </PageShell>
    );
  }

  return (
    <PageShell>
      {game.screen === "menu" && <MenuScreen db={db} game={game} actions={actions} />}
      {game.screen === "run" && <RunScreen db={db} game={game} actions={actions} />}
      {game.screen === "finished" && <FinishedScreen game={game} actions={actions} />}
    </PageShell>
  );
}

function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-frame">
      <div className="world-bg" aria-hidden="true">
        <span className="cloud cloud-a" />
        <span className="cloud cloud-b" />
        <span className="cloud cloud-c" />
      </div>
      <div className="shell">{children}</div>
    </div>
  );
}

function MenuScreen({ db, game, actions }: { db: DbState; game: GameState; actions: GameActions }) {
  return (
    <main className="start-screen">
      <section className="start-panel pixel-panel">
        <div className="brand">
          <p className="kicker">National Pokedex Study Build</p>
          <h1>POKELIKE LAB</h1>
          <p>Prototipo roguelike em React usando o pokelist.json como Pokédex principal.</p>
        </div>

        <div className="start-controls" role="group" aria-label="Modo de jogo">
          <button className={`mode-button ${game.mode === "normal" ? "is-active" : ""}`} onClick={() => actions.selectMode("normal")}>
            Normal
          </button>
          <button className={`mode-button danger ${game.mode === "nuzlocke" ? "is-active" : ""}`} onClick={() => actions.selectMode("nuzlocke")}>
            Nuzlocke
          </button>
        </div>

        <div className="starter-grid">
          {STARTER_IDS.map((id) => (
            <StarterCard
              key={id}
              pokemon={db.pokemon.find((item) => item.id === id)}
              active={game.starterId === id}
              onClick={() => actions.selectStarter(id)}
            />
          ))}
        </div>

        <div className="choice-actions">
          {game.savedRunAvailable && (
            <button className="pixel-button" onClick={actions.continueRun}>
              Continue run
            </button>
          )}
          <button className="pixel-button primary" onClick={() => actions.startRun(game.starterId, game.mode)}>
            Comecar run
          </button>
          <button className="pixel-button" onClick={actions.openBattleTower}>
            Battle Tower
          </button>
          <button className="pixel-button" onClick={actions.openHallOfFame}>
            Hall of Fame
          </button>
          <button className="pixel-button" onClick={actions.openAchievements}>
            Achievements
          </button>
          <button className="pixel-button" onClick={actions.openPatchNotes}>
            Patch notes
          </button>
          <button className="pixel-button" onClick={actions.openSettings}>
            Settings
          </button>
          <button className="pixel-button" onClick={actions.openPrivacy}>
            Privacy
          </button>
        </div>
      </section>
      <GameModal db={db} game={game} actions={actions} />
    </main>
  );
}

function StarterCard({ pokemon, active, onClick }: { pokemon?: PokedexPokemon; active: boolean; onClick: () => void }) {
  if (!pokemon) return null;

  return (
    <button className={`starter-card ${active ? "is-active" : ""}`} onClick={onClick}>
      <img src={pokedexSprite(pokemon)} alt={pokemon.name.english} />
      <strong>{pokemon.name.english}</strong>
      <span className="starter-meta">
        #{padId(pokemon.id)} - {pokemon.species}
      </span>
      <span className="type-row">
        <TypeBadges types={pokemon.type} />
      </span>
      <span className="starter-meta">Base total {statTotal(pokemon.base)}</span>
    </button>
  );
}

function RunScreen({ db, game, actions }: { db: DbState; game: GameState; actions: GameActions }) {
  const maxRouteRow = getMaxRouteRow(game);
  const runTitle = getRunTitle(game);
  const runSubtitle = getRunSubtitle(game, maxRouteRow);

  return (
    <>
      <main className="game-layout">
        <aside className="side-panel">
          <h2 className="panel-title">
            Team <small>{game.team.length}/6</small>
          </h2>
          <div className="team-list">
            {game.team.length ? (
              game.team.map((pokemon, index) => (
                <TeamSlot
                  key={pokemon.uid}
                  pokemon={pokemon}
                  active={index === game.activeTeamIndex}
                  onClick={() => actions.selectTeam(index)}
                />
              ))
            ) : (
              <div className="team-empty">Time vazio</div>
            )}
          </div>
        </aside>

        <section className="route-panel">
          <header className="route-header">
            <div>
              <h1 className="run-title">{runTitle}</h1>
              <p className="run-subtitle">{runSubtitle}</p>
            </div>
            <div className="route-actions">
              <button className="pixel-button" onClick={actions.openPokedex}>
                Pokedex
              </button>
              <button className="pixel-button" onClick={actions.openPatchNotes}>
                Patch notes
              </button>
              <button className="pixel-button" onClick={actions.openAchievements}>
                Achievements
              </button>
              <button className="pixel-button" onClick={actions.openSettings}>
                Settings
              </button>
              <button className="pixel-button" onClick={actions.resetToMenu}>
                Nova run
              </button>
            </div>
          </header>

          <MapInfoPanel game={game} />

          <TraitPanel team={game.team} />

          <RouteBoard game={game} onEnterNode={actions.enterNode} />

          <section className="run-log" aria-label="Registro da run">
            <ul className="log-list">
              {game.log.map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </section>
        </section>

        <aside className="side-panel">
          <h2 className="panel-title">Bag</h2>
          <div className="bag-list">
            <BagItem icon="P" label="Potion" value={game.bag.potion} />
            <BagItem icon="B" label="Ball" value={game.bag.ball} />
            <BagItem icon="$" label="Coins" value={game.bag.coin} />
            <BagItem icon="R" label="Max Revive" value={game.bag.maxRevive} />
            <BagItem icon="C" label="Rare Candy" value={game.bag.rareCandy} />
            <BagItem icon="E" label="Evolution Stone" value={game.bag.evolutionStone} />
            <BagItem icon="H" label="Held Items" value={game.bag.heldItems.length} />
          </div>

          <div className="choice-actions">
            <button className="tool-button primary" disabled={game.bag.potion <= 0} onClick={actions.usePotion}>
              Usar potion
            </button>
            <button className="tool-button" disabled={game.bag.maxRevive <= 0} onClick={actions.useMaxRevive}>
              Max revive
            </button>
            <button className="tool-button" disabled={game.bag.rareCandy <= 0} onClick={actions.useRareCandy}>
              Rare candy
            </button>
            <button className="tool-button" disabled={game.bag.evolutionStone <= 0} onClick={actions.useEvolutionStone}>
              Evolution stone
            </button>
            <button className="tool-button" disabled={game.bag.heldItems.length <= 0} onClick={actions.openHeldBag}>
              Held items
            </button>
          </div>

          <h2 className="panel-title">
            Badges <small>{game.badges}/8</small>
          </h2>
          <div className="badge-grid">
            {GYM_MAPS.map((gym, index) => (
              <span key={gym.badge} className={`badge ${index < game.badges ? "is-earned" : ""}`} title={`${gym.badge} Badge`}>
                {gym.badge.slice(0, 2).toUpperCase()}
              </span>
            ))}
          </div>
        </aside>
      </main>

      <GameModal db={db} game={game} actions={actions} />
    </>
  );
}

function TeamSlot({ pokemon, active, onClick }: { pokemon: RuntimePokemon; active: boolean; onClick: () => void }) {
  const hpPercent = getHpPercent(pokemon);
  const hpStyle = { "--hp": `${hpPercent}%` } as CSSProperties;
  return (
    <button className={`team-slot ${active ? "is-active" : ""}`} onClick={onClick}>
      <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
      <span className="team-info">
        <span className="team-name">{pokemon.name}</span>
        <span className="team-meta">
          Lv. {pokemon.level} {pokemon.shiny ? "[Shiny]" : ""}
        </span>
        {pokemon.heldItem && <span className="held-item">Item: {pokemon.heldItem}</span>}
        <span className={`hp-bar ${hpClass(hpPercent)}`} style={hpStyle} />
        <span className="hp-text">
          {pokemon.hp}/{pokemon.maxHp}
        </span>
      </span>
    </button>
  );
}

function BagItem({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div className="bag-item">
      <span className="bag-icon">{icon}</span>
      <span className="bag-name">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MapInfoPanel({ game }: { game: GameState }) {
  const gym = getGymProfile(game.mapIndex);
  const elite = getEliteProfile(game.routeRow);
  const isElite = game.runPhase === "elite";
  const title = isElite ? `${elite.title}: ${elite.trainer}` : `${gym.city} Gym`;
  const type = isElite ? elite.type : gym.type;
  const details = isElite
    ? "Gauntlet direta: vença cada membro para chegar ao Champion."
    : `${gym.leader} espera no final. Badge: ${gym.badge}.`;
  const rates = isElite ? ["Boss 100%"] : ["Comum 55%", "Incomum 30%", "Raro 14%", game.mapIndex >= 7 ? "Lendario 1%" : "Lendario late"];

  return (
    <section className="map-info-panel" aria-label="Mapa atual">
      <div>
        <span className={`type-badge type-${typeClass(type)}`}>{type}</span>
        <h2>{title}</h2>
        <p>{details}</p>
      </div>
      <div className="rate-row">
        {rates.map((rate) => (
          <span key={rate}>{rate}</span>
        ))}
      </div>
    </section>
  );
}

function TraitPanel({ team }: { team: RuntimePokemon[] }) {
  const traits = getTraitSummary(team).slice(0, 6);

  if (!traits.length) {
    return null;
  }

  return (
    <section className="trait-panel" aria-label="Traits ativos">
      {traits.map((trait) => (
        <span key={trait.type} className={`trait-chip type-${typeClass(trait.type)}`} title={trait.description}>
          {trait.type} T{trait.tier}
        </span>
      ))}
    </section>
  );
}

function RouteBoard({ game, onEnterNode }: { game: GameState; onEnterNode: (nodeId: string) => void }) {
  const route = getRouteForGame(game);
  const maxRouteRow = getMaxRouteRow(game);

  return (
    <div className={`route-board theme-${getMapTheme(game)}`}>
      <svg className="route-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <RouteLines game={game} route={route} maxRouteRow={maxRouteRow} />
      </svg>
      {route.map((node) => (
        <RouteNode key={node.id} node={node} game={game} onEnterNode={onEnterNode} />
      ))}
    </div>
  );
}

function RouteLines({ game, route, maxRouteRow }: { game: GameState; route: RouteNodeData[]; maxRouteRow: number }) {
  const lines: ReactNode[] = [];

  for (let row = 0; row < maxRouteRow; row += 1) {
    const fromNodes = route.filter((node) => node.row === row);
    const toNodes = route.filter((node) => node.row === row + 1);

    fromNodes.forEach((from) => {
      toNodes.forEach((to) => {
        if (Math.abs(from.x - to.x) <= 46 || fromNodes.length === 1 || toNodes.length === 1) {
          const complete = game.completedNodes.includes(from.id) && (game.completedNodes.includes(to.id) || to.row <= game.routeRow);
          lines.push(
            <line
              key={`${from.id}-${to.id}`}
              className={complete ? "is-complete" : ""}
              x1={from.x}
              y1={routeY(from.row, maxRouteRow)}
              x2={to.x}
              y2={routeY(to.row, maxRouteRow)}
            />
          );
        }
      });
    });
  }

  return lines;
}

function RouteNode({ node, game, onEnterNode }: { node: RouteNodeData; game: GameState; onEnterNode: (nodeId: string) => void }) {
  const maxRouteRow = getMaxRouteRow(game);
  const meta = getNodePresentation(node, game);
  const isComplete = game.completedNodes.includes(node.id);
  const isAvailable = node.row === game.routeRow;
  const stateClass = isComplete ? "is-complete" : isAvailable ? "is-available" : "is-locked";

  return (
    <span className={`route-node node-${node.type} ${stateClass}`} style={{ left: `${node.x}%`, top: `${routeY(node.row, maxRouteRow)}%` }}>
      <button className="node-button" title={meta.title} disabled={!isAvailable} onClick={() => onEnterNode(node.id)}>
        <span className="node-icon">{meta.icon}</span>
        <span className="node-label">{meta.label}</span>
      </button>
      <span className="node-tooltip" aria-hidden="true">
        {meta.title}
      </span>
    </span>
  );
}

function GameModal({ db, game, actions }: { db: DbState; game: GameState; actions: GameActions }) {
  if (!game.modal) return null;

  if (game.modal.type === "encounter") {
    const hasShiny = game.modal.options.some((pokemon) => pokemon.shiny);
    const singleEncounter = game.modal.options.length === 1;
    return (
      <Modal
        title={hasShiny ? "A Shiny Pokemon appeared!" : "Wild Pokemon appeared!"}
        subtitle={singleEncounter ? "Um encontro raro cruzou seu caminho." : "Escolha um para tentar adicionar ao time."}
        onClose={actions.skipEncounter}
      >
        <div className={`encounter-grid ${singleEncounter ? "single-encounter" : ""}`}>
          {game.modal.options.map((pokemon, index) => (
            <PokemonCard key={pokemon.uid} pokemon={pokemon}>
              <button className="pixel-button primary" onClick={() => actions.chooseEncounter(index)}>
                {singleEncounter ? `Take ${pokemon.name}!` : "Adicionar"}
              </button>
            </PokemonCard>
          ))}
        </div>
        <CompactTeamStrip team={game.team} />
        <div className="modal-actions">
          <button className="pixel-button" onClick={actions.skipEncounter}>
            Skip
          </button>
        </div>
      </Modal>
    );
  }

  if (game.modal.type === "release") {
    const incoming = game.modal.incoming;
    return (
      <Modal title="Time cheio" subtitle={`Escolha quem sai para ${incoming.name} entrar.`} onClose={actions.keepTeam}>
        <div className="encounter-grid">
          <PokemonCard pokemon={incoming}>
            <span className="tiny">Novo Pokemon</span>
          </PokemonCard>
        </div>
        <div className="release-grid">
          {game.team.map((pokemon, index) => (
            <PokemonCard key={pokemon.uid} pokemon={pokemon}>
              <button className="pixel-button" onClick={() => actions.releaseForIncoming(index)}>
                Trocar
              </button>
            </PokemonCard>
          ))}
        </div>
        <CompactTeamStrip team={game.team} />
        <div className="modal-actions">
          <button className="pixel-button" onClick={actions.keepTeam}>
            Manter time
          </button>
        </div>
      </Modal>
    );
  }

  if (game.modal.type === "itemChoice") {
    return (
      <Modal title="Item Found!" subtitle="Choose one item to keep." onClose={actions.skipItemReward}>
        <div className="item-choice-grid">
          {game.modal.options.map((item, index) => (
            <button key={item.id} className="item-choice-card" onClick={() => actions.chooseItemReward(index)}>
              <span className="item-icon">{item.icon}</span>
              <strong>{item.name}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
        <CompactTeamStrip team={game.team} />
        <div className="modal-actions">
          <button className="pixel-button" onClick={actions.skipItemReward}>
            Skip
          </button>
        </div>
      </Modal>
    );
  }

  if (game.modal.type === "itemEquip") {
    return <ItemEquipModalView game={game} actions={actions} />;
  }

  if (game.modal.type === "heldBag") {
    return <HeldBagModalView game={game} actions={actions} />;
  }

  if (game.modal.type === "battle") {
    return <BattleModalView modal={game.modal} actions={actions} />;
  }

  if (game.modal.type === "message") {
    return (
      <Modal title={game.modal.title} onClose={actions.closeModal} narrow>
        <div className="message-body">
          {game.modal.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {!!game.modal.rewards?.length && (
            <div className="reward-list">
              {game.modal.rewards.map((reward) => (
                <span key={reward} className="reward-pill">
                  {reward}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button className="pixel-button primary" onClick={actions.closeModal}>
            Continuar
          </button>
        </div>
      </Modal>
    );
  }

  if (game.modal.type === "pokedex") {
    return <PokedexModal db={db} game={game} actions={actions} />;
  }

  if (game.modal.type === "pokedexDetail") {
    return <PokedexDetailModal db={db} game={game} actions={actions} />;
  }

  if (game.modal.type === "patchNotes") {
    return <PatchNotesModal actions={actions} />;
  }

  if (game.modal.type === "hallOfFame") {
    return <HallOfFameModal game={game} actions={actions} />;
  }

  if (game.modal.type === "achievements") {
    return <AchievementsModal game={game} actions={actions} />;
  }

  if (game.modal.type === "settings") {
    return <SettingsModal game={game} actions={actions} />;
  }

  if (game.modal.type === "privacy") {
    return <PrivacyModal actions={actions} />;
  }

  if (game.modal.type === "battleTower") {
    return <BattleTowerModal game={game} actions={actions} />;
  }

  return null;
}

function BattleModalView({ modal, actions }: { modal: BattleModal; actions: GameActions }) {
  const [step, setStep] = useState(0);
  const [fast, setFast] = useState(false);

  useEffect(() => {
    setStep(0);
    setFast(false);
  }, [modal.node.id, modal.opponentName, modal.rounds]);

  useEffect(() => {
    if (step >= modal.events.length) return;
    const delay = fast ? 280 : modal.speed >= 5 ? 360 : modal.speed >= 2 ? 560 : 760;
    const timer = window.setTimeout(() => {
      setStep((current) => Math.min(modal.events.length, current + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [fast, modal.events.length, step]);

  const complete = step >= modal.events.length;
  const opponentLabel = modal.opponentName || modal.enemy.name;
  const nodeLabel = modal.nodeLabel || modal.node.label;
  const title = complete ? "Resultado da batalha" : "Batalha";
  const subtitle = complete
    ? `${nodeLabel} contra ${opponentLabel} - ${modal.won ? "seu time venceu" : "seu time caiu"}`
    : `${nodeLabel} contra ${opponentLabel} - duelo em andamento`;

  return (
    <Modal title={title} subtitle={subtitle} onClose={complete ? actions.closeModal : undefined} narrow>
      {!!modal.typeNotes.length && (
        <div className="type-note-row" aria-label="Vantagens de tipo">
          {modal.typeNotes.map((note) => (
            <span key={note}>{note}</span>
          ))}
        </div>
      )}
      <BattlePlayback modal={modal} step={step} setStep={setStep} fast={fast} setFast={setFast} complete={complete} />
      {complete ? (
        <>
          <div className="message-body">
            <p>{modal.won ? "Seu time venceu, ganhou experiencia e seguiu para a proxima etapa." : "A luta foi pesada. Reorganize o time antes de tentar outro caminho."}</p>
            {!!modal.rewards.length && (
              <div className="reward-list">
                {modal.rewards.map((reward) => (
                  <span key={reward} className="reward-pill">
                    {reward}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="modal-actions">
            <button className="pixel-button primary" onClick={actions.closeModal}>
              Continuar
            </button>
          </div>
        </>
      ) : (
        <div className="message-body battle-waiting">
          <p>A batalha esta em andamento. Nada de spoiler: o resultado aparece so quando o ultimo Pokémon cair.</p>
        </div>
      )}
    </Modal>
  );
}

function BattleSpeedBar({ rounds, speed, overtime }: { rounds: number; speed: number; overtime: boolean }) {
  return (
    <div className={`battle-speed ${overtime ? "is-overtime" : ""}`}>
      <span>{rounds} rounds</span>
      <strong>{speed}x speed</strong>
      {overtime && <span>Overtime: ataques 3x</span>}
    </div>
  );
}

function BattlePlayback({
  modal,
  step,
  setStep,
  fast,
  setFast,
  complete
}: {
  modal: BattleModal;
  step: number;
  setStep: Dispatch<SetStateAction<number>>;
  fast: boolean;
  setFast: Dispatch<SetStateAction<boolean>>;
  complete: boolean;
}) {
  const frame = useMemo(() => buildBattleFrame(modal, step), [modal, step]);
  const activeEvent = step === 0 ? undefined : modal.events[step - 1];
  const message = activeEvent?.text ?? `${modal.opponentName} quer batalhar!`;
  const player = frame.playerTeam[frame.playerActiveIndex] ?? frame.playerTeam[0];
  const enemy = frame.enemyTeam[frame.enemyActiveIndex] ?? frame.enemyTeam[0];

  return (
    <section className="battle-playback" aria-label="Replay da batalha">
      <BattleSpeedBar rounds={modal.rounds} speed={fast ? 5 : modal.speed} overtime={modal.overtime} />
      {player && enemy && (
        <BattleStage
          player={player}
          enemy={enemy}
          won={modal.won}
          overtime={modal.overtime}
          message={message}
          attacker={activeEvent?.kind === "hit" ? activeEvent.attacker : undefined}
        />
      )}
      <BattleLineup playerTeam={frame.playerTeam} enemyTeam={frame.enemyTeam} playerActiveIndex={frame.playerActiveIndex} enemyActiveIndex={frame.enemyActiveIndex} />
      <div className="battle-ticker">
        <strong>{complete ? "Resultado final" : `Turno ${Math.min(step + 1, modal.events.length)}/${modal.events.length}`}</strong>
        <span>{complete ? (modal.won ? "Seu time segurou a luta." : "Seu time precisa se recompor.") : message}</span>
      </div>
      <div className="battle-controls">
        <button className="tool-button" onClick={() => setFast((value) => !value)}>
          {fast ? "Velocidade normal" : "Acelerar"}
        </button>
        <button className="tool-button primary" onClick={() => setStep(modal.events.length)}>
          Pular animacao
        </button>
      </div>
    </section>
  );
}

function BattleStage({
  player,
  enemy,
  won,
  overtime,
  message,
  attacker
}: {
  player: RuntimePokemon;
  enemy: RuntimePokemon;
  won: boolean;
  overtime: boolean;
  message: string;
  attacker?: BattleSide;
}) {
  const playerHpStyle = { "--hp": `${getHpPercent(player)}%` } as CSSProperties;
  const enemyHpStyle = { "--hp": `${getHpPercent(enemy)}%` } as CSSProperties;

  return (
    <section className={`battle-stage ${won ? "is-win" : "is-loss"} ${overtime ? "is-overtime" : ""} ${attacker === "enemy" ? "enemy-turn" : "player-turn"}`} aria-label="Cena de batalha">
      <div className={`battle-side player-side ${attacker === "enemy" ? "is-target" : "is-attacking"}`}>
        <img src={pokemonSprite(player)} alt={player.name} />
        <span>{player.name}</span>
        <span className={`hp-bar ${hpClass(getHpPercent(player))}`} style={playerHpStyle} />
      </div>
      <div className={`attack-fx attack-${typeClass(attacker === "enemy" ? enemy.move.type : player.move.type)}`}>
        <span />
      </div>
      <div className={`battle-side enemy-side ${attacker === "enemy" ? "is-attacking" : "is-target"}`}>
        <img src={pokemonSprite(enemy)} alt={enemy.name} />
        <span>{enemy.name}</span>
        <span className={`hp-bar ${hpClass(getHpPercent(enemy))}`} style={enemyHpStyle} />
      </div>
      <div className="battle-banner">{message}</div>
    </section>
  );
}

function BattleLineup({
  playerTeam,
  enemyTeam,
  playerActiveIndex,
  enemyActiveIndex
}: {
  playerTeam: RuntimePokemon[];
  enemyTeam: RuntimePokemon[];
  playerActiveIndex: number;
  enemyActiveIndex: number;
}) {
  return (
    <section className="battle-lineup" aria-label="Lineup da batalha">
      <div>
        <h3>Seu time</h3>
        <div className="lineup-list">
          {playerTeam.map((pokemon, index) => (
            <MiniBattleSlot key={pokemon.uid} pokemon={pokemon} active={index === playerActiveIndex} />
          ))}
        </div>
      </div>
      <div>
        <h3>Oponente</h3>
        <div className="lineup-list">
          {enemyTeam.map((pokemon, index) => (
            <MiniBattleSlot key={pokemon.uid} pokemon={pokemon} active={index === enemyActiveIndex} enemy />
          ))}
        </div>
      </div>
    </section>
  );
}

function MiniBattleSlot({ pokemon, active = false, enemy = false }: { pokemon: RuntimePokemon; active?: boolean; enemy?: boolean }) {
  const hpPercent = getHpPercent(pokemon);
  const hpStyle = { "--hp": `${hpPercent}%` } as CSSProperties;
  return (
    <article className={`mini-battle-slot ${enemy ? "is-enemy" : "is-player"} ${active ? "is-active" : ""} ${pokemon.hp <= 0 ? "fainted" : ""}`}>
      <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
      <div>
        <strong>{pokemon.name}</strong>
        <span>
          Lv. {pokemon.level} {pokemon.heldItem ? `- ${pokemon.heldItem}` : ""}
        </span>
        <span className={`hp-bar ${hpClass(hpPercent)}`} style={hpStyle} />
      </div>
    </article>
  );
}

function buildBattleFrame(
  modal: BattleModal,
  step: number
): {
  playerTeam: RuntimePokemon[];
  enemyTeam: RuntimePokemon[];
  playerActiveIndex: number;
  enemyActiveIndex: number;
} {
  if (step >= modal.events.length) {
    return {
      playerTeam: cloneRuntimeTeam(modal.playerTeamAfter),
      enemyTeam: cloneRuntimeTeam(modal.enemyTeamAfter),
      playerActiveIndex: findFirstAlive(modal.playerTeamAfter),
      enemyActiveIndex: findFirstAlive(modal.enemyTeamAfter)
    };
  }

  const playerTeam = cloneRuntimeTeam(modal.playerTeamBefore);
  const enemyTeam = cloneRuntimeTeam(modal.enemyTeamBefore);
  let playerActiveIndex = findFirstAlive(playerTeam);
  let enemyActiveIndex = findFirstAlive(enemyTeam);

  modal.events.slice(0, step).forEach((event) => {
    if (event.kind === "hit") {
      const team = event.target === "player" ? playerTeam : enemyTeam;
      const target = team[event.targetIndex];
      if (target) {
        target.hp = clamp(target.hp - event.damage, 0, target.maxHp);
      }
    }

    if (event.kind === "faint") {
      const team = event.side === "player" ? playerTeam : enemyTeam;
      const target = team[event.targetIndex];
      if (target) target.hp = 0;
    }

    if (event.kind === "heal") {
      const team = event.side === "player" ? playerTeam : enemyTeam;
      const target = team[event.targetIndex];
      if (target) target.hp = clamp(target.hp + event.amount, 0, target.maxHp);
    }

    if (event.kind === "switch") {
      if (event.side === "player") playerActiveIndex = event.toIndex;
      if (event.side === "enemy") enemyActiveIndex = event.toIndex;
    }
  });

  if (playerTeam[playerActiveIndex]?.hp <= 0) playerActiveIndex = findFirstAlive(playerTeam, playerActiveIndex);
  if (enemyTeam[enemyActiveIndex]?.hp <= 0) enemyActiveIndex = findFirstAlive(enemyTeam, enemyActiveIndex);

  return { playerTeam, enemyTeam, playerActiveIndex, enemyActiveIndex };
}

function cloneRuntimeTeam(team: RuntimePokemon[]): RuntimePokemon[] {
  return team.map((pokemon) => ({ ...pokemon, stats: { ...pokemon.stats }, base: { ...pokemon.base }, move: { ...pokemon.move, name: { ...pokemon.move.name } } }));
}

function findFirstAlive(team: RuntimePokemon[], fallback = 0): number {
  const aliveIndex = team.findIndex((pokemon) => pokemon.hp > 0);
  return aliveIndex >= 0 ? aliveIndex : Math.min(fallback, Math.max(0, team.length - 1));
}

function CompactTeamStrip({ team }: { team: RuntimePokemon[] }) {
  if (!team.length) return null;

  return (
    <section className="compact-team-strip" aria-label="Time atual">
      {team.map((pokemon) => {
        const hpPercent = getHpPercent(pokemon);
        const hpStyle = { "--hp": `${hpPercent}%` } as CSSProperties;
        return (
          <span key={pokemon.uid} className={pokemon.hp <= 0 ? "fainted" : ""}>
            <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
            <small>{pokemon.name}</small>
            <span className={`hp-bar ${hpClass(hpPercent)}`} style={hpStyle} />
          </span>
        );
      })}
    </section>
  );
}

function Modal({
  title,
  subtitle,
  children,
  onClose,
  narrow = false
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose?: () => void;
  narrow?: boolean;
}) {
  return (
    <div className="modal-backdrop">
      <section className={`modal ${narrow ? "narrow" : ""}`}>
        <header className="modal-header">
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {onClose && (
            <button className="close-button" onClick={onClose} aria-label="Fechar">
              X
            </button>
          )}
        </header>
        {children}
      </section>
    </div>
  );
}

function PokedexModal({ db, game, actions }: { db: DbState; game: GameState; actions: GameActions }) {
  const matches = db.pokemon.filter((pokemon) => {
    const query = game.pokedexQuery.trim().toLowerCase();
    const typeMatch = game.pokedexType === "all" || pokemon.type.includes(game.pokedexType);
    const queryMatch = !query || pokemon.name.english.toLowerCase().includes(query) || padId(pokemon.id).includes(query);
    return typeMatch && queryMatch;
  });

  return (
    <Modal title="National Pokedex" subtitle={`${db.pokemon.length} Pokemon carregados do pokelist.json.`} onClose={actions.closeModal}>
      <div className="dex-controls">
        <input
          className="search-input"
          type="search"
          value={game.pokedexQuery}
          placeholder="Buscar por nome ou numero"
          onChange={(event) => actions.setPokedexQuery(event.target.value)}
        />
        <div className="type-filter">
          {TYPE_FILTERS.map((type) => (
            <button key={type} className={`filter-button ${game.pokedexType === type ? "is-active" : ""}`} onClick={() => actions.setPokedexType(type)}>
              {type === "all" ? "Todos" : type}
            </button>
          ))}
        </div>
      </div>
      <p className="dex-count">{matches.length} encontrados</p>
      <div className="dex-grid">
        {matches.map((pokemon) => (
          <button key={pokemon.id} className="dex-card" onClick={() => actions.openPokedexDetail(pokemon.id)}>
            <img src={pokedexSprite(pokemon)} alt={pokemon.name.english} loading="lazy" />
            <span className="tiny">#{padId(pokemon.id)}</span>
            <span className="dex-name">{pokemon.name.english}</span>
            <span className="dex-flags">
              {game.progress.caughtIds.includes(pokemon.id) && <small>Caught</small>}
              {game.progress.shinyIds.includes(pokemon.id) && <small>Shiny</small>}
            </span>
            <span className="type-row">
              <TypeBadges types={pokemon.type} />
            </span>
            <span className="tiny">Base {statTotal(pokemon.base)}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function PokedexDetailModal({ db, game, actions }: { db: DbState; game: GameState; actions: GameActions }) {
  if (!game.modal || game.modal.type !== "pokedexDetail") return null;
  const pokemonId = game.modal.pokemonId;
  const pokemon = db.pokemon.find((item) => item.id === pokemonId);
  if (!pokemon) return null;

  const chain = getEvolutionChain(db.pokemon, pokemon);
  const location = getPrototypeLocation(pokemon);

  return (
    <Modal title={pokemon.name.english} subtitle={`#${padId(pokemon.id)} - ${pokemon.species}`} onClose={actions.backToPokedex}>
      <div className="dex-detail">
        <section className="dex-detail-hero">
          <img className={game.pokedexShinyPreview ? "is-shiny-preview" : ""} src={pokedexSprite(pokemon, game.pokedexShinyPreview)} alt={pokemon.name.english} />
          <div className="type-row">
            <TypeBadges types={pokemon.type} />
          </div>
          <button className={`filter-button ${game.pokedexShinyPreview ? "is-active" : ""}`} onClick={actions.togglePokedexShiny}>
            Shiny preview
          </button>
        </section>

        <section className="dex-detail-body">
          <p>{pokemon.description}</p>
          <div className="detail-section">
            <h3>Dados do pokelist</h3>
            <p className="card-subtitle">
              {pokemon.generation ?? "National Pokédex"} {pokemon.habitat ? `- ${pokemon.habitat}` : ""} {pokemon.isLegendary ? "- Legendary" : ""} {pokemon.isMythical ? "- Mythical" : ""}
            </p>
            {!!pokemon.abilities?.length && <p className="card-subtitle">Abilities: {pokemon.abilities.join(", ")}</p>}
            {damageProfileSummary(pokemon.damageTaken).map((line) => (
              <p key={line} className="card-subtitle">
                {line}
              </p>
            ))}
          </div>
          <div className="detail-section">
            <h3>Base stats</h3>
            <div className="stat-list">
              {STAT_KEYS.map((key) => (
                <StatRow key={key} label={statLabel(key)} value={pokemon.base[key]} max={160} />
              ))}
            </div>
          </div>
          <div className="detail-section">
            <h3>Evolucao</h3>
            <div className="evo-chain">
              {chain.map((entry) => (
                <span key={`${entry.id}-${entry.method}`} className="evo-step">
                  <img src={pokedexSpriteById(db.pokemon, entry.id)} alt={entry.name} />
                  <strong>{entry.name}</strong>
                  <small>{entry.method}</small>
                </span>
              ))}
            </div>
          </div>
          <div className="detail-section">
            <h3>Onde encontrar</h3>
            <p className="card-subtitle">{location}</p>
          </div>
        </section>
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.backToPokedex}>
          Voltar para Pokédex
        </button>
      </div>
    </Modal>
  );
}

function PatchNotesModal({ actions }: { actions: GameActions }) {
  return (
    <Modal title="Patch Notes" subtitle="Notas proprias do PokeLike Lab." onClose={actions.closeModal}>
      <div className="patch-list">
        {PATCH_NOTES.map((entry) => (
          <article key={entry.version} className="patch-card">
            <div>
              <h3>
                {entry.version} - {entry.title}
              </h3>
              <p className="card-subtitle">{entry.date}</p>
            </div>
            <ul>
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function HallOfFameModal({ game, actions }: { game: GameState; actions: GameActions }) {
  return (
    <Modal title="Hall of Fame" subtitle={`${game.progress.hallOfFame.length} registro(s) salvos neste navegador.`} onClose={actions.closeModal}>
      <div className="hof-grid">
        {game.progress.hallOfFame.length ? (
          game.progress.hallOfFame.map((entry) => (
            <article key={entry.id} className="hof-card">
              <h3>{getHallOfFameTitle(entry)}</h3>
              <p className="card-subtitle">
                {entry.date} - {entry.mode} - badges {entry.badges}
              </p>
              <div className="hof-team">
                {entry.team.map((pokemon) => (
                  <span key={pokemon.uid}>
                    <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
                    <small>{pokemon.name}</small>
                  </span>
                ))}
              </div>
            </article>
          ))
        ) : (
          <p className="card-subtitle">Venca uma run para registrar seu primeiro time.</p>
        )}
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function AchievementsModal({ game, actions }: { game: GameState; actions: GameActions }) {
  return (
    <Modal title="Achievements" subtitle={`${game.progress.achievements.length}/${ACHIEVEMENTS.length} desbloqueados.`} onClose={actions.closeModal}>
      <div className="achievement-grid">
        {ACHIEVEMENTS.map((achievement) => {
          const unlocked = game.progress.achievements.includes(achievement.id);
          return (
            <article key={achievement.id} className={`achievement-card ${unlocked ? "is-earned" : ""}`}>
              <strong>{achievement.title}</strong>
              <span>{achievement.description}</span>
            </article>
          );
        })}
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function SettingsModal({ game, actions }: { game: GameState; actions: GameActions }) {
  return (
    <Modal title="Settings" subtitle="Preferencias salvas localmente." onClose={actions.closeModal} narrow>
      <div className="settings-list">
        <button className={`settings-row ${game.settings.darkMode ? "is-active" : ""}`} onClick={actions.toggleDarkMode}>
          <span>Dark mode</span>
          <strong>{game.settings.darkMode ? "ON" : "OFF"}</strong>
        </button>
        <button className={`settings-row ${game.settings.autoSkip ? "is-active" : ""}`} onClick={actions.toggleAutoSkip}>
          <span>Auto-skip animations</span>
          <strong>{game.settings.autoSkip ? "ON" : "OFF"}</strong>
        </button>
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function PrivacyModal({ actions }: { actions: GameActions }) {
  return (
    <Modal title="Privacy" subtitle="Sem login, sem backend, sem tracking." onClose={actions.closeModal} narrow>
      <div className="message-body">
        <p>O PokeLike Lab salva progresso apenas no navegador usando localStorage.</p>
        <p>Nenhum dado e enviado para servidor proprio neste prototipo.</p>
        <p>Se voce limpar os dados do navegador, runs, achievements e Hall of Fame somem.</p>
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function BattleTowerModal({ game, actions }: { game: GameState; actions: GameActions }) {
  const unlockedStages = clamp(game.progress.hallOfFame.length + 1, 1, BATTLE_TOWER_STAGES.length);

  return (
    <Modal title="Battle Tower" subtitle="Stages regionais simples para estudo de endless mode." onClose={actions.closeModal}>
      <div className="tower-grid">
        {BATTLE_TOWER_STAGES.map((stage, index) => {
          const stageNumber = index + 1;
          const unlocked = stageNumber <= unlockedStages;
          return (
            <button key={stage} className="tower-card" disabled={!unlocked} onClick={() => actions.startBattleTower(stageNumber)}>
              <strong>{stage}</strong>
              <span>{unlocked ? "Disponivel" : "Bloqueado pelo Hall of Fame"}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function ItemEquipModalView({ game, actions }: { game: GameState; actions: GameActions }) {
  if (!game.modal || game.modal.type !== "itemEquip") return null;
  const item = getItemById(game.modal.itemId);

  return (
    <Modal title="Equip Item" subtitle="Choose a Pokemon or keep it in the bag." onClose={actions.cancelItemEquip} narrow>
      <div className="equip-panel">
        <div className="equip-item-summary">
          <span className="item-icon">{item.icon}</span>
          <div>
            <strong>{item.name}</strong>
            <span>{item.description}</span>
          </div>
        </div>
        <div className="equip-team-list">
          {game.team.map((pokemon, index) => (
            <article key={pokemon.uid} className="equip-row">
              <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
              <div>
                <strong>{pokemon.name}</strong>
                <span>Lv{pokemon.level}</span>
              </div>
              <span className="equip-held">{pokemon.heldItem ? itemName(pokemon.heldItem) : "- empty -"}</span>
              <button className="pixel-button primary" onClick={() => actions.equipPendingItem(index)}>
                {pokemon.heldItem ? "Swap" : "Equip"}
              </button>
              {pokemon.heldItem && (
                <button className="close-button small" onClick={() => actions.removeHeldItem(index)} aria-label={`Remove ${pokemon.heldItem}`}>
                  X
                </button>
              )}
            </article>
          ))}
        </div>
        {game.modal.source === "choice" && (
          <button className="pixel-button" onClick={actions.keepItemInBag}>
            Keep in Bag
          </button>
        )}
        <button className="pixel-button" onClick={actions.cancelItemEquip}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}

function HeldBagModalView({ game, actions }: { game: GameState; actions: GameActions }) {
  return (
    <Modal title="Held Items" subtitle={`${game.bag.heldItems.length} item(s) in bag.`} onClose={actions.closeModal} narrow>
      <div className="held-bag-list">
        {game.bag.heldItems.length ? (
          game.bag.heldItems.map((itemId, index) => {
            const item = getItemById(itemId);
            return (
              <button key={`${itemId}-${index}`} className="held-bag-row" onClick={() => actions.openEquipBagItem(index)}>
                <span className="item-icon">{item.icon}</span>
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </button>
            );
          })
        ) : (
          <p className="card-subtitle">Nenhum held item guardado.</p>
        )}
      </div>
      <div className="modal-actions">
        <button className="pixel-button primary" onClick={actions.closeModal}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}

function PokemonCard({ pokemon, children }: { pokemon: RuntimePokemon; children: ReactNode }) {
  const hpPercent = getHpPercent(pokemon);
  const move = pokemon.move;
  const hpStyle = { "--hp": `${hpPercent}%` } as CSSProperties;

  return (
    <article className={`pokemon-card ${pokemon.hp <= 0 ? "fainted" : ""}`}>
      <div className="pokemon-portrait">
        <img src={pokemonSprite(pokemon)} alt={pokemon.name} />
      </div>
      {pokemon.shiny && <span className="shiny-tag">[Shiny]</span>}
      <h3 className="pokemon-name">{pokemon.name}</h3>
      <p className="card-subtitle">
        Lv. {pokemon.level} - #{padId(pokemon.id)}
      </p>
      {pokemon.heldItem && <span className="held-item card-held-item">Item: {pokemon.heldItem}</span>}
      <div className="type-row">
        <TypeBadges types={pokemon.types} />
      </div>
      <div className="stat-list">
        {CARD_STATS.map(([key, label]) => (
          <StatRow key={key} label={label} value={pokemon.stats[key]} max={165} />
        ))}
      </div>
      <div>
        <span className={`hp-bar ${hpClass(hpPercent)}`} style={hpStyle} />
        <span className="hp-text">
          {pokemon.hp}/{pokemon.maxHp}
        </span>
      </div>
      <div className="move-box">
        <span className="move-name">{move.name.english}</span>
        <span className="move-meta">
          <span className={`type-badge type-${typeClass(move.category)}`}>{move.category}</span>
          <span className={`type-badge type-${typeClass(move.type)}`}>{move.type}</span>
        </span>
        <span className="tiny">{move.power} PWR</span>
      </div>
      <div className="choice-actions">{children}</div>
    </article>
  );
}

function StatRow({ label, value, max }: { label: string; value: number; max: number }) {
  const percent = clamp(Math.round((value / max) * 100), 5, 100);
  const statStyle = { "--value": `${percent}%` } as CSSProperties;
  return (
    <span className="stat-row">
      <span>{label}</span>
      <span className="stat-track" style={statStyle} />
      <span>{value}</span>
    </span>
  );
}

function TypeBadges({ types }: { types: string[] }) {
  return types.map((type) => (
    <span key={type} className={`type-badge type-${typeClass(type)}`}>
      {type}
    </span>
  ));
}

function FinishedScreen({ game, actions }: { game: GameState; actions: GameActions }) {
  const won = game.screen === "finished" && game.runPhase === "elite" && game.routeRow > getMaxRouteRow(game) && game.team.some((pokemon) => pokemon.hp > 0);

  return (
    <main className="finished-panel">
      <section className="finished-card pixel-panel">
        <h1>{won ? "Run completa" : "Run encerrada"}</h1>
        <p>{won ? "Voce venceu 8 ginasios, a Elite Four e o Champion." : "Todo o time caiu nessa tentativa."}</p>
        <p>
          Badges: {game.badges}/8 - Eventos: {game.eventCount}
        </p>
        <div className="team-list">
          {game.team.map((pokemon, index) => (
            <TeamSlot key={pokemon.uid} pokemon={pokemon} active={index === game.activeTeamIndex} onClick={() => {}} />
          ))}
        </div>
        <div className="modal-actions">
          {won && (
            <button className="pixel-button" onClick={actions.shareRun}>
              Share team
            </button>
          )}
          <button className="pixel-button primary" onClick={actions.resetToMenu}>
            Voltar ao menu
          </button>
        </div>
      </section>
    </main>
  );
}

function makeActions(db: DbState, setGame: Dispatch<SetStateAction<GameState>>): GameActions {
  const pushLog = (draft: GameState, message: string): GameState => ({
    ...draft,
    log: [message, ...draft.log].slice(0, 8)
  });

  const completeNode = (draft: GameState, nodeId: string): GameState => ({
    ...draft,
    routeRow: draft.routeRow + 1,
    completedNodes: draft.completedNodes.includes(nodeId) ? draft.completedNodes : [...draft.completedNodes, nodeId]
  });

  const completeModalNode = (draft: GameState, message: string): GameState => {
    const nodeId = draft.modal && "nodeId" in draft.modal ? draft.modal.nodeId : undefined;
    const completed = nodeId ? completeNode(draft, nodeId) : draft;
    return pushLog({ ...completed, modal: null }, message);
  };

  const healTeam = (team: RuntimePokemon[], amount: number): RuntimePokemon[] =>
    team.map((pokemon) => {
      if (pokemon.hp <= 0) return pokemon;
      return {
        ...pokemon,
        hp: clamp(pokemon.hp + Math.round(pokemon.maxHp * amount), 0, pokemon.maxHp)
      };
    });

  const damageTeam = (team: RuntimePokemon[], amount: number): RuntimePokemon[] => {
    const alive = team.filter((pokemon) => pokemon.hp > 0);
    if (!alive.length) return team;

    return team.map((pokemon, index) => {
      if (pokemon.hp <= 0) return pokemon;
      const spread = 0.42 + (index % 3) * 0.16 + Math.random() * 0.18;
      const damage = Math.max(3, Math.round((amount * spread) / alive.length));
      return { ...pokemon, hp: clamp(pokemon.hp - damage, 0, pokemon.maxHp) };
    });
  };

  const levelTeam = (team: RuntimePokemon[], mode: Mode, amount: number): RuntimePokemon[] =>
    team.map((pokemon) => {
      if (pokemon.hp <= 0 && mode === "nuzlocke") return pokemon;
      const level = pokemon.level + amount;
      const stats = calculateStats(pokemon.base, level);
      const maxHp = stats.HP;

      return {
        ...pokemon,
        level,
        stats,
        maxHp,
        hp: clamp(pokemon.hp + Math.max(1, maxHp - pokemon.maxHp) + amount * 2, 0, maxHp),
        move: chooseMove(db.moves, pokemon.types, pokemon.id, level)
      };
    });

  const makeEncounterOptions = (draft: GameState, forceShiny = false): RuntimePokemon[] => {
    const level = getEncounterLevel(draft);
    const usedIds = new Set([...draft.team.map((pokemon) => pokemon.id), ...WILD_STARTER_BLOCKLIST]);

    return Array.from({ length: forceShiny ? 1 : 3 }, () => {
      const pokemon = pickEncounterPokemon(db.pokemon, draft, usedIds);
      usedIds.add(pokemon.id);
      const option = makePokemon(db.moves, pokemon, level + Math.floor(Math.random() * 3), readProgress().buffs);
      return forceShiny ? { ...option, shiny: true } : option;
    });
  };

  return {
    selectMode(mode: Mode) {
      setGame((draft) => ({ ...draft, mode }));
    },
    selectStarter(starterId: number) {
      setGame((draft) => ({ ...draft, starterId }));
    },
    continueRun() {
      const savedRun = readSavedRun();
      if (!savedRun) return;
      setGame({
        ...savedRun,
        savedRunAvailable: true,
        settings: readSettings(),
        progress: readProgress()
      });
    },
    startRun(starterId: number, mode: Mode) {
      const starterSource = db.pokemon.find((pokemon) => pokemon.id === starterId) ?? db.pokemon[0];
      if (!starterSource) return;
      const progress = readProgress();
      const starter = makePokemon(db.moves, starterSource, 5, progress.buffs);
      setGame({
        ...createInitialRunState(),
        screen: "run",
        mode,
        runKind: "kanto",
        runPhase: "gym",
        mapIndex: 1,
        eliteStage: 1,
        towerStage: 1,
        seed: makeSeed(),
        starterId,
        savedRunAvailable: true,
        progress,
        team: [starter],
        log: [`${starter.name} entrou no time.`, mode === "nuzlocke" ? "Modo Nuzlocke ligado." : "Modo Normal ligado."]
      });
    },
    resetToMenu() {
      clearSavedRun();
      setGame((draft) => ({ ...createInitialRunState(), mode: draft.mode, starterId: draft.starterId, savedRunAvailable: false }));
    },
    selectTeam(activeTeamIndex: number) {
      setGame((draft) => ({ ...draft, activeTeamIndex }));
    },
    openPokedex() {
      setGame((draft) => ({ ...draft, modal: { type: "pokedex" } }));
    },
    openPokedexDetail(pokemonId: number) {
      setGame((draft) => ({
        ...draft,
        pokedexShinyPreview: false,
        modal: { type: "pokedexDetail", pokemonId }
      }));
    },
    backToPokedex() {
      setGame((draft) => ({ ...draft, modal: { type: "pokedex" }, pokedexShinyPreview: false }));
    },
    togglePokedexShiny() {
      setGame((draft) => ({ ...draft, pokedexShinyPreview: !draft.pokedexShinyPreview }));
    },
    openPatchNotes() {
      setGame((draft) => ({ ...draft, modal: { type: "patchNotes" } }));
    },
    openHallOfFame() {
      setGame((draft) => ({ ...draft, modal: { type: "hallOfFame" } }));
    },
    openAchievements() {
      setGame((draft) => ({ ...draft, modal: { type: "achievements" } }));
    },
    openSettings() {
      setGame((draft) => ({ ...draft, modal: { type: "settings" } }));
    },
    openPrivacy() {
      setGame((draft) => ({ ...draft, modal: { type: "privacy" } }));
    },
    openBattleTower() {
      setGame((draft) => ({ ...draft, modal: { type: "battleTower" } }));
    },
    openHeldBag() {
      setGame((draft) => ({ ...draft, modal: { type: "heldBag" } }));
    },
    startBattleTower(stage: number) {
      const progress = readProgress();
      const starterSource = db.pokemon.find((pokemon) => pokemon.id === 25) ?? db.pokemon[0];
      if (!starterSource) return;
      const starter = makePokemon(db.moves, starterSource, 10 + stage * 3, progress.buffs);
      setGame({
        ...createInitialRunState(),
        screen: "run",
        mode: "normal",
        runKind: "tower",
        runPhase: "gym",
        mapIndex: clamp(stage, 1, MAX_GYM_MAPS),
        eliteStage: 1,
        towerStage: stage,
        seed: makeSeed(),
        starterId: starterSource.id,
        savedRunAvailable: true,
        progress,
        bag: {
          potion: 3,
          ball: 4,
          coin: 180,
          maxRevive: 1,
          rareCandy: 1,
          evolutionStone: 0,
          heldItems: []
        },
        team: [starter],
        log: [`Battle Tower ${BATTLE_TOWER_STAGES[stage - 1]} iniciada.`, `${starter.name} entrou no time.`]
      });
    },
    toggleDarkMode() {
      setGame((draft) => ({ ...draft, settings: { ...draft.settings, darkMode: !draft.settings.darkMode } }));
    },
    toggleAutoSkip() {
      setGame((draft) => ({ ...draft, settings: { ...draft.settings, autoSkip: !draft.settings.autoSkip } }));
    },
    closeModal() {
      setGame((draft) => {
        if (draft.modal?.type === "battle" && !draft.modal.won && draft.team.every((pokemon) => pokemon.hp <= 0)) {
          return { ...draft, screen: "finished", modal: null };
        }

        return { ...draft, modal: null };
      });
    },
    setPokedexQuery(pokedexQuery: string) {
      setGame((draft) => ({ ...draft, pokedexQuery }));
    },
    setPokedexType(pokedexType: string) {
      setGame((draft) => ({ ...draft, pokedexType }));
    },
    enterNode(nodeId: string) {
      setGame((draft) => {
        const route = getRouteForGame(draft);
        const node = route.find((item) => item.id === nodeId);
        if (!node || node.row !== draft.routeRow) return draft;

        const next = { ...draft, lastNodeId: node.id, eventCount: draft.eventCount + 1 };

        if (node.type === "wild" || node.type === "shiny") {
          const cachedOptions = draft.encounterCache[node.id];
          const options = cachedOptions ?? makeEncounterOptions(draft, node.type === "shiny");
          return {
            ...next,
            encounterCache: cachedOptions ? next.encounterCache : { ...next.encounterCache, [node.id]: options },
            modal: {
              type: "encounter",
              nodeId,
              options
            }
          };
        }

        if (node.type === "trainer" || node.type === "boss") {
          return resolveBattle(next, node);
        }

        if (node.type === "rest") {
          const completed = completeNode({ ...next, team: healTeam(next.team, 0.72) }, node.id);
          return pushLog(
            {
              ...completed,
              modal: {
                type: "message",
                title: "Descanso",
                body: ["Seu time respirou um pouco e recuperou boa parte do HP."],
                rewards: ["HP restaurado"]
              }
            },
            "O time recuperou HP no descanso."
          );
        }

        if (node.type === "item") {
          return {
            ...next,
            modal: {
              type: "itemChoice",
              nodeId: node.id,
              options: makeItemChoices(next)
            }
          };
        }

        return next;
      });
    },
    chooseEncounter(index: number) {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "encounter") return draft;
        const incoming = draft.modal.options[index];
        if (!incoming) return draft;

        const withBall = {
          ...draft,
          bag: { ...draft.bag, ball: Math.max(0, draft.bag.ball - 1) }
        };

        if (draft.team.length < 6) {
          const team = [...draft.team, incoming];
          const progress = updateAchievements(recordCapture(withBall.progress, incoming), { ...withBall, team });
          return completeModalNode({ ...withBall, team, progress }, `${incoming.name} entrou no time.`);
        }

        return {
          ...withBall,
          progress: recordCapture(withBall.progress, incoming),
          modal: {
            type: "release",
            incoming,
            nodeId: draft.modal.nodeId
          }
        };
      });
    },
    skipEncounter() {
      setGame((draft) => completeModalNode(draft, "Voce ignorou o encontro e seguiu caminho."));
    },
    chooseItemReward(index: number) {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "itemChoice") return draft;
        const item = draft.modal.options[index];
        if (!item) return draft;

        if (item.kind === "held") {
          return {
            ...draft,
            modal: {
              type: "itemEquip",
              nodeId: draft.modal.nodeId,
              itemId: item.id,
              source: "choice",
              previousOptions: draft.modal.options
            }
          };
        }

        const completed = completeNode(draft, draft.modal.nodeId);
        const [rewarded, label] = applyConsumableReward(completed, item);
        return pushLog(
          {
            ...rewarded,
            modal: {
              type: "message",
              title: "Item guardado",
              body: [`${item.name} foi adicionado a bag.`],
              rewards: [label]
            }
          },
          `Item encontrado: ${label}.`
        );
      });
    },
    skipItemReward() {
      setGame((draft) => completeModalNode(draft, "Voce ignorou o item e seguiu caminho."));
    },
    keepItemInBag() {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "itemEquip") return draft;
        const modal = draft.modal;
        const item = getItemById(modal.itemId);
        const withItem = {
          ...draft,
          bag: addHeldItemToBag(draft.bag, item.id)
        };
        const completed = modal.source === "choice" && modal.nodeId ? completeNode(withItem, modal.nodeId) : withItem;
        return pushLog({ ...completed, modal: null }, `${item.name} foi guardado na bag.`);
      });
    },
    cancelItemEquip() {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "itemEquip") return draft;
        if (draft.modal.source === "choice" && draft.modal.previousOptions && draft.modal.nodeId) {
          return {
            ...draft,
            modal: {
              type: "itemChoice",
              nodeId: draft.modal.nodeId,
              options: draft.modal.previousOptions
            }
          };
        }

        return { ...draft, modal: { type: "heldBag" } };
      });
    },
    equipPendingItem(teamIndex: number) {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "itemEquip") return draft;
        const modal = draft.modal;
        const pokemon = draft.team[teamIndex];
        if (!pokemon) return draft;

        const item = getItemById(modal.itemId);
        const oldHeldItem = pokemon.heldItem;
        const team = draft.team.map((member, index) => (index === teamIndex ? { ...member, heldItem: item.name } : member));
        let bag = modal.source === "bag" ? removeHeldItemFromBag(draft.bag, item.id) : draft.bag;

        if (oldHeldItem) {
          bag = addHeldItemToBag(bag, heldItemIdFromName(oldHeldItem));
        }

        const withEquipped = {
          ...draft,
          team,
          bag,
          activeTeamIndex: teamIndex
        };
        const completed = modal.source === "choice" && modal.nodeId ? completeNode(withEquipped, modal.nodeId) : withEquipped;
        return pushLog({ ...completed, modal: null }, `${pokemon.name} equipou ${item.name}.`);
      });
    },
    removeHeldItem(teamIndex: number) {
      setGame((draft) => {
        const pokemon = draft.team[teamIndex];
        if (!pokemon?.heldItem) return draft;
        const heldItem = pokemon.heldItem;
        const team = draft.team.map((member, index) => (index === teamIndex ? { ...member, heldItem: undefined } : member));
        return pushLog(
          {
            ...draft,
            team,
            bag: addHeldItemToBag(draft.bag, heldItemIdFromName(heldItem))
          },
          `${pokemon.name} removeu ${itemName(heldItem)}.`
        );
      });
    },
    openEquipBagItem(itemIndex: number) {
      setGame((draft) => {
        const itemId = draft.bag.heldItems[itemIndex];
        if (!itemId) return draft;
        return {
          ...draft,
          modal: {
            type: "itemEquip",
            itemId,
            source: "bag"
          }
        };
      });
    },
    releaseForIncoming(index: number) {
      setGame((draft) => {
        if (!draft.modal || draft.modal.type !== "release") return draft;
        const oldPokemon = draft.team[index];
        const incoming = draft.modal.incoming;
        const team = draft.team.map((pokemon, itemIndex) => (itemIndex === index ? incoming : pokemon));
        const progress = updateAchievements(draft.progress, { ...draft, team });
        return completeModalNode({ ...draft, team, progress, activeTeamIndex: index }, `${oldPokemon.name} saiu. ${incoming.name} entrou no time.`);
      });
    },
    keepTeam() {
      setGame((draft) => completeModalNode(draft, "O time ficou como estava."));
    },
    usePotion() {
      setGame((draft) => {
        if (draft.bag.potion <= 0) return draft;
        const targetIndex = draft.team
          .map((pokemon, index) => ({ pokemon, index }))
          .filter(({ pokemon }) => pokemon.hp > 0 && pokemon.hp < pokemon.maxHp)
          .sort((a, b) => a.pokemon.hp / a.pokemon.maxHp - b.pokemon.hp / b.pokemon.maxHp)[0]?.index;

        if (targetIndex === undefined) {
          return pushLog(draft, "Nenhum Pokemon precisava de potion.");
        }

        const team = draft.team.map((pokemon, index) => {
          if (index !== targetIndex) return pokemon;
          return {
            ...pokemon,
            hp: clamp(pokemon.hp + Math.round(pokemon.maxHp * 0.48), 0, pokemon.maxHp)
          };
        });

        return pushLog(
          {
            ...draft,
            team,
            bag: { ...draft.bag, potion: draft.bag.potion - 1 }
          },
          `${draft.team[targetIndex].name} recuperou HP com potion.`
        );
      });
    },
    useMaxRevive() {
      setGame((draft) => {
        if (draft.bag.maxRevive <= 0) return draft;
        const targetIndex = draft.team.findIndex((pokemon) => pokemon.hp <= 0);
        if (targetIndex < 0) return pushLog(draft, "Nenhum Pokemon estava desmaiado.");
        const team = draft.team.map((pokemon, index) => (index === targetIndex ? { ...pokemon, hp: pokemon.maxHp } : pokemon));
        return pushLog({ ...draft, team, bag: { ...draft.bag, maxRevive: draft.bag.maxRevive - 1 } }, `${draft.team[targetIndex].name} voltou para a batalha.`);
      });
    },
    useRareCandy() {
      setGame((draft) => {
        if (draft.bag.rareCandy <= 0 || !draft.team[draft.activeTeamIndex]) return draft;
        const team = levelTeam(
          draft.team.map((pokemon, index) => (index === draft.activeTeamIndex ? pokemon : pokemon)),
          draft.mode,
          0
        ).map((pokemon, index) => (index === draft.activeTeamIndex ? maybeEvolvePokemon({ ...pokemon, level: pokemon.level + 3, stats: calculateStats(pokemon.base, pokemon.level + 3), maxHp: calculateStats(pokemon.base, pokemon.level + 3).HP }, db) : pokemon));
        return pushLog({ ...draft, team, bag: { ...draft.bag, rareCandy: draft.bag.rareCandy - 1 } }, `${team[draft.activeTeamIndex].name} recebeu Rare Candy.`);
      });
    },
    useEvolutionStone() {
      setGame((draft) => {
        if (draft.bag.evolutionStone <= 0 || !draft.team[draft.activeTeamIndex]) return draft;
        const current = draft.team[draft.activeTeamIndex];
        const evolved = maybeEvolvePokemon(current, db, true);
        if (evolved.id === current.id) return pushLog(draft, `${current.name} nao reagiu a Evolution Stone.`);
        const team = draft.team.map((pokemon, index) => (index === draft.activeTeamIndex ? evolved : pokemon));
        return pushLog({ ...draft, team, bag: { ...draft.bag, evolutionStone: draft.bag.evolutionStone - 1 } }, `${current.name} evoluiu para ${evolved.name}.`);
      });
    },
    shareRun() {
      const progress = readProgress();
      const latest = progress.hallOfFame[0];
      const text = latest
        ? `PokeLike Lab ${latest.runKind === "tower" ? "Battle Tower" : "Kanto"} team: ${latest.team.map((pokemon) => `${pokemon.name} Lv.${pokemon.level}`).join(", ")}`
        : "PokeLike Lab run!";
      if ("share" in navigator && typeof navigator.share === "function") {
        void navigator.share({ title: "PokeLike Lab", text });
      } else {
        void navigator.clipboard?.writeText(text);
      }
    }
  };

  function resolveBattle(draft: GameState, node: RouteNodeData): GameState {
    const level = getBattleLevel(draft, node);
    const enemyTeam = makeEnemyTeam(db, draft, node, level, draft.progress.buffs);
    const enemy = enemyTeam[0];
    const opponentName = getBattleOpponentName(draft, node, enemy.name);
    const nodeLabel = getNodePresentation(node, draft).label;
    const playerTeamBefore = cloneRuntimeTeam(draft.team);
    const enemyTeamBefore = cloneRuntimeTeam(enemyTeam);
    const typeNotes = buildBattleTypeNotes(draft.team, enemyTeam, db.types);
    const teamPower = scoreBattleTeam(draft.team, enemyTeam, db.types);
    const traitBonus = getTraitSummary(draft.team).reduce((sum, trait) => sum + trait.tier * 18, 0);
    const bossMultiplier = draft.runPhase === "elite" ? 1.02 : 0.94 + draft.mapIndex * 0.015;
    const enemyPower = scoreBattleTeam(enemyTeam, draft.team, db.types) * (node.type === "boss" ? bossMultiplier : 0.78);
    const chance = clamp(0.36 + teamPower / Math.max(1, teamPower + enemyPower), 0.42, 0.96);
    const duel = simulateDuel(playerTeamBefore, enemyTeamBefore, db.types, opponentName, traitBonus);
    const won = duel.won;

    if (!won) {
      return pushLog(
        {
          ...draft,
          team: duel.playerTeamAfter,
          modal: {
            type: "battle",
            won,
            enemy,
            enemyTeam,
            playerTeamBefore,
            playerTeamAfter: duel.playerTeamAfter,
            enemyTeamBefore,
            enemyTeamAfter: duel.enemyTeamAfter,
            events: duel.events,
            node,
            nodeLabel,
            opponentName,
            rewards: duel.overtime ? ["overtime"] : [],
            typeNotes,
            chance: Math.round(chance * 100),
            rounds: duel.rounds,
            speed: duel.speed,
            overtime: duel.overtime
          }
        },
        `Batalha contra ${opponentName} em andamento.`
      );
    }

    const rewards = [`+${node.type === "boss" ? 110 : 50} coins`, "+nivel"];
    if (duel.overtime) rewards.push("overtime");
    const rewardedPlayerTeam = levelTeam(duel.playerTeamAfter, draft.mode, node.type === "boss" ? 2 : 1).map((pokemon) => maybeEvolvePokemon(pokemon, db));
    let next = {
      ...draft,
      team: rewardedPlayerTeam,
      bag: {
        ...draft.bag,
        coin: draft.bag.coin + (node.type === "boss" ? 110 : 50)
      }
    };

    if (getTraitSummary(next.team).some((trait) => trait.type === "Bug")) {
      next = { ...next, team: levelTeam(next.team, draft.mode, 1) };
      rewards.push("Bug trait +level");
    }

    if (node.type === "boss" && draft.runPhase === "gym") {
      const gym = getGymProfile(draft.mapIndex);
      next = {
        ...next,
        badges: clamp(next.badges + 1, 0, 8),
        bag: {
          ...next.bag,
          potion: next.bag.potion + 1,
          rareCandy: next.bag.rareCandy + 1,
          evolutionStone: next.bag.evolutionStone + (next.badges % 2 === 0 ? 1 : 0)
        }
      };
      rewards.push(`${gym.badge} badge`, "+potion", "+rare candy");
    }

    if (node.type === "boss" && draft.runPhase === "gym") {
      if (next.badges >= MAX_GYM_MAPS) {
        next = {
          ...next,
          runPhase: "elite",
          eliteStage: 1,
          routeRow: 1,
          completedNodes: ["start"],
          encounterCache: {},
          team: healTeam(next.team, 0.58)
        };
        rewards.push("Elite Four liberada", "HP restaurado");
      } else {
        const nextGym = getGymProfile(next.badges + 1);
        next = {
          ...next,
          mapIndex: next.badges + 1,
          routeRow: 1,
          completedNodes: ["start"],
          encounterCache: {},
          team: healTeam(next.team, 0.42)
        };
        rewards.push(`${nextGym.city} aberto`);
      }
    } else {
      next = completeNode(next, node.id);
      if (next.runPhase === "elite") {
        next = { ...next, eliteStage: clamp(next.routeRow, 1, ELITE_FOUR.length) };
      }
    }

    const finished = next.runPhase === "elite" && next.routeRow > getMaxRouteRow(next);
    const hallOfFameEntry = finished ? makeHallOfFameEntry(next) : null;
    const progressWithWin = hallOfFameEntry
      ? awardMetaBuff(
          updateAchievements(
            {
              ...next.progress,
              hallOfFame: [hallOfFameEntry, ...next.progress.hallOfFame].slice(0, 20)
            },
            { ...next, screen: "finished" }
          ),
          next.team[0]
        )
      : updateAchievements(next.progress, next);

    return pushLog(
      {
        ...next,
        progress: progressWithWin,
        screen: finished ? "finished" : "run",
        modal: finished
          ? null
          : {
              type: "battle",
              won,
              enemy,
              enemyTeam,
              playerTeamBefore,
              playerTeamAfter: duel.playerTeamAfter,
              enemyTeamBefore,
              enemyTeamAfter: duel.enemyTeamAfter,
              events: duel.events,
              node,
              nodeLabel,
              opponentName,
              rewards,
              typeNotes,
              chance: Math.round(chance * 100),
              rounds: duel.rounds,
              speed: duel.speed,
              overtime: duel.overtime
            }
      },
      `Batalha contra ${opponentName} em andamento.`
    );
  }
}

function normalizePokeList(pokelist: PokeListPokemon[], legacyPokedex: PokedexPokemon[] = []): PokedexPokemon[] {
  const legacyById = new Map(legacyPokedex.map((pokemon) => [pokemon.id, pokemon]));
  const byDisplayName = new Map<string, PokeListPokemon>();

  pokelist.forEach((pokemon) => {
    byDisplayName.set(formatPokemonName(pokemon.name).toLowerCase(), pokemon);
    byDisplayName.set(pokemon.name.toLowerCase(), pokemon);
  });

  const childrenByParentId = new Map<number, PokeListPokemon[]>();
  pokelist.forEach((pokemon) => {
    const parentName = pokemon.evolves_from;
    if (!parentName || parentName === "None") return;
    const parent = byDisplayName.get(parentName.toLowerCase()) ?? byDisplayName.get(formatPokemonName(parentName).toLowerCase());
    if (!parent) return;
    childrenByParentId.set(parent.id, [...(childrenByParentId.get(parent.id) ?? []), pokemon]);
  });

  return pokelist
    .map((pokemon): PokedexPokemon => {
      const legacy = legacyById.get(pokemon.id);
      const parent = pokemon.evolves_from && pokemon.evolves_from !== "None" ? byDisplayName.get(pokemon.evolves_from.toLowerCase()) : undefined;
      const children = childrenByParentId.get(pokemon.id) ?? [];
      const evolution = legacy?.evolution ?? {
        ...(parent ? { prev: [String(parent.id), `Evolui de ${formatPokemonName(parent.name)}`] as [string, string] } : {}),
        ...(children.length ? { next: children.map((child) => [String(child.id), "Evolui"] as [string, string]) } : {})
      };

      return {
        id: pokemon.id,
        name: { english: formatPokemonName(pokemon.name) },
        type: pokemon.types.map(formatTypeName),
        base: {
          HP: pokemon.stats.hp,
          Attack: pokemon.stats.attack,
          Defense: pokemon.stats.defense,
          "Sp. Attack": pokemon.stats.special_attack,
          "Sp. Defense": pokemon.stats.special_defense,
          Speed: pokemon.stats.speed
        },
        species: pokemon.category.replace(/\bPokemon\b/g, "Pokémon"),
        description: pokemon.description,
        evolution: Object.keys(evolution).length ? evolution : undefined,
        generation: formatGeneration(pokemon.generation),
        isLegendary: pokemon.is_legendary,
        isMythical: pokemon.is_mythical,
        habitat: pokemon.habitat,
        height: pokemon.height,
        weight: pokemon.weight,
        abilities: pokemon.abilities,
        damageTaken: pokemon.damage_taken,
        spriteUrl: pokemon.sprite_url,
        shinySpriteUrl: pokemon.shiny_sprite_url
      };
    })
    .sort((a, b) => a.id - b.id);
}

function formatPokemonName(name: string): string {
  return name
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
}

function formatTypeName(type: string): string {
  return type ? type[0].toUpperCase() + type.slice(1).toLowerCase() : type;
}

function formatGeneration(generation: string): string {
  const roman = generation.split("-").at(-1)?.toUpperCase() ?? "";
  return roman ? `Generation ${roman}` : generation;
}

function makePokemon(moves: Move[], pokemon: PokedexPokemon, level: number, buffs: ProgressState["buffs"] = {}): RuntimePokemon {
  const base = applyStatBuffs(pokemon.base, buffs[String(pokemon.id)]);
  const stats = calculateStats(base, level);
  const shiny = Math.random() < 1 / 64;

  return {
    uid: `${pokemon.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    id: pokemon.id,
    name: pokemon.name.english,
    species: pokemon.species,
    description: pokemon.description,
    types: pokemon.type,
    base,
    level,
    stats,
    maxHp: stats.HP,
    hp: stats.HP,
    shiny,
    move: chooseMove(moves, pokemon.type, pokemon.id, level),
    heldItem: chooseHeldItem(pokemon.type),
    generation: pokemon.generation,
    isLegendary: pokemon.isLegendary,
    isMythical: pokemon.isMythical,
    habitat: pokemon.habitat,
    abilities: pokemon.abilities,
    damageTaken: pokemon.damageTaken,
    spriteUrl: pokemon.spriteUrl,
    shinySpriteUrl: pokemon.shinySpriteUrl
  };
}

function applyStatBuffs(base: BaseStats, buffs: Partial<Record<StatKey, number>> = {}): BaseStats {
  return STAT_KEYS.reduce((next, key) => {
    const buff = buffs[key] ?? 0;
    next[key] = Math.round(base[key] * (1 + buff * 0.1));
    return next;
  }, {} as BaseStats);
}

function chooseHeldItem(types: string[]): string | undefined {
  if (types.includes("Electric")) return "Magnet";
  if (types.includes("Grass")) return "Miracle Seed";
  if (types.includes("Poison")) return "Poison Barb";
  if (types.includes("Rock")) return "Hard Stone";
  if (types.includes("Water")) return "Mystic Water";
  return undefined;
}

function getItemById(id: string): RewardItem {
  return ITEM_CATALOG.find((item) => item.id === id || item.name === id) ?? ITEM_CATALOG[0];
}

function itemName(idOrName: string): string {
  return getItemById(idOrName).name;
}

function heldItemIdFromName(name: string): string {
  const item = ITEM_CATALOG.find((entry) => entry.name === name || entry.id === name);
  return item?.id ?? typeClass(name);
}

function addHeldItemToBag(bag: BagState, itemId: string): BagState {
  return {
    ...bag,
    heldItems: [...bag.heldItems, itemId]
  };
}

function removeHeldItemFromBag(bag: BagState, itemId: string): BagState {
  const index = bag.heldItems.findIndex((entry) => entry === itemId);
  if (index < 0) return bag;
  return {
    ...bag,
    heldItems: bag.heldItems.filter((_, itemIndex) => itemIndex !== index)
  };
}

function makeItemChoices(game: GameState): RewardItem[] {
  const heldItems = ITEM_CATALOG.filter((item) => item.kind === "held");
  const consumables = ITEM_CATALOG.filter((item) => item.kind === "consumable");
  const profile = getGymProfile(game.mapIndex);
  const preferredIds = profile.encounterTypes
    .map((type) => {
      if (type === "Grass") return "miracle-seed";
      if (type === "Electric") return "magnet";
      if (type === "Rock" || type === "Ground") return "hard-stone";
      if (type === "Water" || type === "Ice") return "mystic-water";
      if (type === "Poison" || type === "Bug") return "poison-barb";
      if (type === "Psychic" || type === "Ghost") return "twisted-spoon";
      return "";
    })
    .filter(Boolean);
  const preferredHeld = preferredIds.map((id) => getItemById(id)).filter((item) => item.kind === "held");
  const heldPool = uniqueItems([...preferredHeld, ...shuffleItems(heldItems)]);
  const rawChoices = [heldPool[0], heldPool[1], shuffleItems(consumables)[0], shuffleItems(heldItems)[0]].filter(
    (item): item is RewardItem => Boolean(item)
  );
  const choices = uniqueItems(rawChoices);

  return shuffleItems(choices).slice(0, 3);
}

function applyConsumableReward(game: GameState, item: RewardItem): [GameState, string] {
  if (item.id === "max-revive") return [{ ...game, bag: { ...game.bag, maxRevive: game.bag.maxRevive + 1 } }, "+max revive"];
  if (item.id === "rare-candy") return [{ ...game, bag: { ...game.bag, rareCandy: game.bag.rareCandy + 1 } }, "+rare candy"];
  if (item.id === "evolution-stone") return [{ ...game, bag: { ...game.bag, evolutionStone: game.bag.evolutionStone + 1 } }, "+evolution stone"];
  if (item.id === "potion-pack") return [{ ...game, bag: { ...game.bag, potion: game.bag.potion + 2 } }, "+2 potions"];
  if (item.id === "ball-pack") return [{ ...game, bag: { ...game.bag, ball: game.bag.ball + 3 } }, "+3 balls"];

  return [{ ...game, bag: addHeldItemToBag(game.bag, item.id) }, `+${item.name}`];
}

function shuffleItems<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function uniqueItems<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function calculateStats(base: BaseStats, level: number): BaseStats {
  return STAT_KEYS.reduce((stats, key) => {
    const value = base[key];
    if (key === "HP") {
      stats[key] = Math.round((2 * value * level) / 100 + level + 10);
    } else {
      stats[key] = Math.round((2 * value * level) / 100 + 5);
    }
    return stats;
  }, {} as BaseStats);
}

function chooseMove(moves: Move[], types: string[], pokemonId: number, level: number): Move {
  const typedMoves = moves.filter((move) => types.includes(move.type));
  const normalMoves = moves.filter((move) => move.type === "Normal");
  const pool = typedMoves.length ? typedMoves : normalMoves;
  const sorted = [...pool].sort((a, b) => Number(a.power) - Number(b.power));
  const index = (pokemonId * 3 + level) % sorted.length;
  return sorted[index] || moves[0];
}

function pickRoutePokemon(pokemonList: PokedexPokemon[], preferStrong: boolean, excludedIds = new Set<number>()): PokedexPokemon {
  const pool = pokemonList.filter((pokemon) => {
    if (excludedIds.has(pokemon.id)) return false;
    if (!preferStrong && WILD_STARTER_BLOCKLIST.has(pokemon.id)) return false;
    if (!preferStrong) return true;
    return pokemon.id > 30 && statTotal(pokemon.base) >= 390;
  });

  return pool[Math.floor(Math.random() * pool.length)] || pokemonList[0];
}

function pickEncounterPokemon(pokemonList: PokedexPokemon[], game: GameState, excludedIds = new Set<number>()): PokedexPokemon {
  const profile = getGymProfile(game.mapIndex);
  const preferredTypes = profile.encounterTypes;
  const allowed = pokemonList.filter((pokemon) => {
    if (excludedIds.has(pokemon.id)) return false;
    if (WILD_STARTER_BLOCKLIST.has(pokemon.id)) return false;
    return pokemon.type.some((type) => preferredTypes.includes(type));
  });

  const fallback = pokemonList.filter((pokemon) => !excludedIds.has(pokemon.id) && !WILD_STARTER_BLOCKLIST.has(pokemon.id));
  const pool = allowed.length >= 8 ? allowed : fallback;
  const mapPower = game.mapIndex + game.routeRow / 10;
  const isSpecial = (pokemon: PokedexPokemon) => Boolean(pokemon.isLegendary || pokemon.isMythical);

  const common = pool.filter((pokemon) => !isSpecial(pokemon) && statTotal(pokemon.base) <= 390 + mapPower * 12);
  const uncommon = pool.filter((pokemon) => !isSpecial(pokemon) && statTotal(pokemon.base) > 320 && statTotal(pokemon.base) <= 480 + mapPower * 8);
  const rare = pool.filter((pokemon) => !isSpecial(pokemon) && statTotal(pokemon.base) > 410);
  const legendary = game.mapIndex >= 7 ? pool.filter(isSpecial) : [];

  const bucket = weightedPick([
    { weight: 55, values: common },
    { weight: 30, values: uncommon },
    { weight: 14, values: rare },
    { weight: 1, values: legendary }
  ]);

  return bucket[Math.floor(Math.random() * bucket.length)] || pool[Math.floor(Math.random() * pool.length)] || pokemonList[0];
}

function makeEnemyTeam(db: DbState, game: GameState, node: RouteNodeData, level: number, buffs: ProgressState["buffs"]): RuntimePokemon[] {
  if (node.type === "boss" && game.runPhase === "elite") {
    const profile = getEliteProfile(game.routeRow);
    return makeFixedTeam(db, profile.teamIds, level, buffs);
  }

  if (node.type === "boss") {
    const profile = getGymProfile(game.mapIndex);
    return makeFixedTeam(db, profile.teamIds, level, buffs);
  }

  const count = clamp(2 + Math.floor(game.mapIndex / 3) + Math.floor(game.routeRow / 5), 2, 4);
  const excludedIds = new Set<number>();

  return Array.from({ length: count }, (_, index) => {
    const source = pickEncounterPokemon(db.pokemon, game, excludedIds);
    excludedIds.add(source.id);
    return makePokemon(db.moves, source, level + Math.floor(index / 2) + 1, buffs);
  });
}

function makeFixedTeam(db: DbState, ids: number[], level: number, buffs: ProgressState["buffs"]): RuntimePokemon[] {
  return ids
    .map((id, index) => {
      const source = db.pokemon.find((pokemon) => pokemon.id === id);
      return source ? makePokemon(db.moves, source, level + Math.floor(index / 2), buffs) : null;
    })
    .filter((pokemon): pokemon is RuntimePokemon => Boolean(pokemon));
}

function weightedPick<T>(buckets: Array<{ weight: number; values: T[] }>): T[] {
  const usable = buckets.filter((bucket) => bucket.values.length > 0 && bucket.weight > 0);
  const total = usable.reduce((sum, bucket) => sum + bucket.weight, 0);
  let roll = Math.random() * total;

  for (const bucket of usable) {
    roll -= bucket.weight;
    if (roll <= 0) return bucket.values;
  }

  return usable[0]?.values ?? [];
}

function simulateDuel(playerBefore: RuntimePokemon[], enemyBefore: RuntimePokemon[], typeChart: TypeData[], opponentName: string, traitBonus: number): DuelResult {
  const playerTeam = cloneRuntimeTeam(playerBefore);
  const enemyTeam = cloneRuntimeTeam(enemyBefore);
  const events: BattleEvent[] = [{ kind: "message", text: `${opponentName} entrou na batalha!` }];
  let rounds = 0;
  let overtime = false;
  const maxRounds = 160;

  while (rounds < maxRounds && hasAlive(playerTeam) && hasAlive(enemyTeam)) {
    rounds += 1;
    if (rounds === 100) {
      overtime = true;
      events.push({ kind: "message", text: "OVERTIME: ataques 3x!" });
    }

    const playerActiveIndex = findFirstAlive(playerTeam);
    const enemyActiveIndex = findFirstAlive(enemyTeam);
    const player = playerTeam[playerActiveIndex];
    const enemy = enemyTeam[enemyActiveIndex];
    const playerTempo = player.stats.Speed + traitBonus * 0.12 + Math.random() * 8;
    const enemyTempo = enemy.stats.Speed + Math.random() * 8;
    const order: BattleSide[] = playerTempo >= enemyTempo ? ["player", "enemy"] : ["enemy", "player"];

    order.forEach((side) => {
      if (!hasAlive(playerTeam) || !hasAlive(enemyTeam)) return;
      performDuelAttack({ side, playerTeam, enemyTeam, typeChart, opponentName, overtime, traitBonus, events });
    });
  }

  if (hasAlive(playerTeam) && hasAlive(enemyTeam)) {
    const playerRatio = teamHpRatio(playerTeam);
    const enemyRatio = teamHpRatio(enemyTeam);
    const loser = playerRatio >= enemyRatio ? enemyTeam : playerTeam;
    events.push({ kind: "message", text: "O juiz encerrou a luta por resistencia." });
    loser.forEach((pokemon, index) => {
      if (pokemon.hp > 0) {
        pokemon.hp = 0;
        events.push({ kind: "faint", side: loser === enemyTeam ? "enemy" : "player", targetIndex: index, text: `${pokemon.name} caiu!` });
      }
    });
  }

  const won = hasAlive(playerTeam) && !hasAlive(enemyTeam);
  events.push({ kind: "message", text: "A poeira baixou. Resultado pronto." });

  return {
    won,
    playerTeamAfter: playerTeam,
    enemyTeamAfter: enemyTeam,
    events,
    rounds,
    speed: rounds >= 30 ? 5 : rounds >= 18 ? 2 : 1,
    overtime
  };
}

function performDuelAttack({
  side,
  playerTeam,
  enemyTeam,
  typeChart,
  opponentName,
  overtime,
  traitBonus,
  events
}: {
  side: BattleSide;
  playerTeam: RuntimePokemon[];
  enemyTeam: RuntimePokemon[];
  typeChart: TypeData[];
  opponentName: string;
  overtime: boolean;
  traitBonus: number;
  events: BattleEvent[];
}) {
  const attackerTeam = side === "player" ? playerTeam : enemyTeam;
  const targetTeam = side === "player" ? enemyTeam : playerTeam;
  const targetSide: BattleSide = side === "player" ? "enemy" : "player";
  const attackerIndex = findFirstAlive(attackerTeam);
  const targetIndex = findFirstAlive(targetTeam);
  const attacker = attackerTeam[attackerIndex];
  const target = targetTeam[targetIndex];
  if (!attacker || !target || attacker.hp <= 0 || target.hp <= 0) return;

  const effectiveness = getTypeEffectiveness(attacker.move.type, target.types, typeChart, target.damageTaken);
  let damage = calculateDuelDamage(attacker, target, effectiveness, overtime, side === "player" ? traitBonus : 0);
  const maxChunk = Math.max(4, Math.round(target.maxHp * (overtime ? 0.9 : 0.56)));
  damage = Math.min(damage, maxChunk, target.hp);

  const targetHadFullHp = target.hp === target.maxHp;
  const targetItem = target.heldItem ? heldItemIdFromName(target.heldItem) : "";
  if (targetItem === "focus-sash" && targetHadFullHp && damage >= target.hp && target.hp > 1) {
    damage = target.hp - 1;
  }

  target.hp = clamp(target.hp - damage, 0, target.maxHp);
  events.push({
    kind: "hit",
    attacker: side,
    target: targetSide,
    targetIndex,
    damage,
    effectiveness,
    text: `${attacker.name} usou ${attacker.move.name.english}! ${effectivenessText(effectiveness)} -${damage} HP`
  });

  if (targetItem === "focus-sash" && targetHadFullHp && target.hp === 1) {
    events.push({ kind: "message", text: `${target.name} segurou com Focus Sash!` });
  }

  if (attacker.heldItem && heldItemIdFromName(attacker.heldItem) === "shell-bell" && damage > 0 && attacker.hp > 0) {
    const heal = Math.max(1, Math.round(damage * 0.12));
    attacker.hp = clamp(attacker.hp + heal, 0, attacker.maxHp);
    events.push({ kind: "heal", side, targetIndex: attackerIndex, amount: heal, text: `${attacker.name} recuperou ${heal} HP com Shell Bell.` });
  }

  if (target.hp <= 0) {
    events.push({ kind: "faint", side: targetSide, targetIndex, text: `${target.name} caiu!` });
    const nextIndex = targetTeam.findIndex((pokemon, index) => index !== targetIndex && pokemon.hp > 0);
    if (nextIndex >= 0) {
      events.push({
        kind: "switch",
        side: targetSide,
        fromIndex: targetIndex,
        toIndex: nextIndex,
        text: targetSide === "enemy" ? `${opponentName} enviou ${targetTeam[nextIndex].name}!` : `${targetTeam[nextIndex].name} entrou na batalha!`
      });
    }
  }
}

function calculateDuelDamage(attacker: RuntimePokemon, target: RuntimePokemon, effectiveness: number, overtime: boolean, traitBonus: number): number {
  const category = attacker.move.category;
  const attackStat = category === "Physical" ? attacker.stats.Attack : attacker.stats["Sp. Attack"];
  const defenseStat = category === "Physical" ? target.stats.Defense : target.stats["Sp. Defense"];
  const power = clamp(Number(attacker.move.power) || 40, 20, 160);
  const base = (((2 * attacker.level) / 5 + 2) * power * Math.max(1, attackStat)) / Math.max(1, defenseStat) / 50 + 2;
  const stab = attacker.types.includes(attacker.move.type) ? getStabMultiplier(attacker) : 1;
  const held = getHeldMoveMultiplier(attacker);
  const ability = getAbilityMoveMultiplier(attacker);
  const trait = 1 + traitBonus / 520;
  const randomFactor = 0.92 + Math.random() * 0.16;
  const overtimeMultiplier = overtime ? 3 : 1;
  const rawDamage = base * stab * battleDamageScale(effectiveness) * held * ability * trait * randomFactor * overtimeMultiplier;
  const floor = Math.max(1, Math.round(attacker.level * 0.28));
  return Math.max(floor, Math.round(rawDamage));
}

function getStabMultiplier(pokemon: RuntimePokemon): number {
  return pokemon.abilities?.some((ability) => ability.toLowerCase().includes("adaptability")) ? 2 : 1.5;
}

function getHeldMoveMultiplier(pokemon: RuntimePokemon): number {
  if (!pokemon.heldItem) return 1;
  const itemId = heldItemIdFromName(pokemon.heldItem);
  if (itemId === "choice-band" && pokemon.move.category === "Physical") return 1.4;
  if (itemId === "miracle-seed" && pokemon.move.type === "Grass") return 1.5;
  if (itemId === "twisted-spoon" && pokemon.move.type === "Psychic") return 1.5;
  if (itemId === "magnet" && pokemon.move.type === "Electric") return 1.5;
  if (itemId === "hard-stone" && (pokemon.move.type === "Rock" || pokemon.move.type === "Ground")) return 1.35;
  if (itemId === "mystic-water" && (pokemon.move.type === "Water" || pokemon.move.type === "Ice")) return 1.35;
  if (itemId === "poison-barb" && pokemon.move.type === "Poison") return 1.35;
  return 1;
}

function getAbilityMoveMultiplier(pokemon: RuntimePokemon): number {
  const hpRatio = pokemon.maxHp ? pokemon.hp / pokemon.maxHp : 1;
  const abilities = pokemon.abilities?.map((ability) => ability.toLowerCase()) ?? [];
  if (hpRatio <= 1 / 3 && abilities.some((ability) => ability.includes("overgrow")) && pokemon.move.type === "Grass") return 1.5;
  if (hpRatio <= 1 / 3 && abilities.some((ability) => ability.includes("blaze")) && pokemon.move.type === "Fire") return 1.5;
  if (hpRatio <= 1 / 3 && abilities.some((ability) => ability.includes("torrent")) && pokemon.move.type === "Water") return 1.5;
  if (hpRatio <= 1 / 3 && abilities.some((ability) => ability.includes("swarm")) && pokemon.move.type === "Bug") return 1.5;
  if (abilities.some((ability) => ability.includes("huge power") || ability.includes("pure power")) && pokemon.move.category === "Physical") return 1.45;
  if (abilities.some((ability) => ability.includes("technician")) && Number(pokemon.move.power) <= 60) return 1.25;
  return 1;
}

function hasAlive(team: RuntimePokemon[]): boolean {
  return team.some((pokemon) => pokemon.hp > 0);
}

function teamHpRatio(team: RuntimePokemon[]): number {
  const maxHp = team.reduce((sum, pokemon) => sum + pokemon.maxHp, 0);
  if (!maxHp) return 0;
  return team.reduce((sum, pokemon) => sum + Math.max(0, pokemon.hp), 0) / maxHp;
}

function makeEnemyTeamAfter(enemyTeam: RuntimePokemon[], won: boolean): RuntimePokemon[] {
  if (won) {
    return enemyTeam.map((pokemon) => ({ ...pokemon, hp: 0 }));
  }

  return enemyTeam.map((pokemon, index) => {
    if (index > 1) return pokemon;
    const damage = Math.round(pokemon.maxHp * (index === 0 ? 0.48 : 0.24));
    return { ...pokemon, hp: clamp(pokemon.hp - damage, 1, pokemon.maxHp) };
  });
}

function createBattleEvents(
  playerBefore: RuntimePokemon[],
  playerAfter: RuntimePokemon[],
  enemyBefore: RuntimePokemon[],
  enemyAfter: RuntimePokemon[],
  won: boolean,
  overtime: boolean,
  opponentName: string,
  typeChart: TypeData[]
): BattleEvent[] {
  const events: BattleEvent[] = [{ kind: "message", text: `${opponentName} entrou na batalha!` }];
  if (overtime) events.push({ kind: "message", text: "OVERTIME: ataques 3x!" });

  const playerDamageRemaining = playerBefore.map((pokemon, index) => Math.max(0, pokemon.hp - (playerAfter[index]?.hp ?? pokemon.hp)));
  const enemyDamageRemaining = enemyBefore.map((pokemon, index) => Math.max(0, pokemon.hp - (enemyAfter[index]?.hp ?? pokemon.hp)));
  let playerActiveIndex = findFirstAlive(playerBefore);
  let enemyActiveIndex = findFirstAlive(enemyBefore);

  const addPlayerHit = (targetIndex: number, requestedDamage: number) => {
    const target = enemyBefore[targetIndex];
    const attacker = playerBefore[playerActiveIndex] ?? playerBefore[0];
    if (!target || !attacker || requestedDamage <= 0) return;
    const effectiveness = getTypeEffectiveness(attacker.move.type, target.types, typeChart, target.damageTaken);
    const damage = Math.min(enemyDamageRemaining[targetIndex], Math.max(1, Math.round(requestedDamage * battleDamageScale(effectiveness))));
    if (damage <= 0) return;
    enemyDamageRemaining[targetIndex] -= damage;
    events.push({
      kind: "hit",
      attacker: "player",
      target: "enemy",
      targetIndex,
      damage,
      effectiveness,
      text: `${attacker.name} usou ${attacker.move.name.english}! ${effectivenessText(effectiveness)}`
    });
    if (enemyDamageRemaining[targetIndex] <= 0 && enemyAfter[targetIndex]?.hp <= 0) {
      events.push({ kind: "faint", side: "enemy", targetIndex, text: `${target.name} caiu!` });
    }
  };

  const addEnemyHit = () => {
    const targetIndex = nextDamagedIndex(playerDamageRemaining, playerBefore, playerActiveIndex);
    const attacker = enemyBefore[enemyActiveIndex] ?? enemyBefore[0];
    const target = playerBefore[targetIndex];
    if (!attacker || !target || targetIndex < 0) return;
    if (targetIndex !== playerActiveIndex) {
      events.push({
        kind: "switch",
        side: "player",
        fromIndex: playerActiveIndex,
        toIndex: targetIndex,
        text: `${target.name} entrou para segurar a luta.`
      });
      playerActiveIndex = targetIndex;
    }
    const effectiveness = getTypeEffectiveness(attacker.move.type, target.types, typeChart, target.damageTaken);
    const damage = Math.min(playerDamageRemaining[targetIndex], Math.max(1, Math.round(target.maxHp * 0.34 * battleDamageScale(effectiveness))));
    if (damage <= 0) return;
    playerDamageRemaining[targetIndex] -= damage;
    events.push({
      kind: "hit",
      attacker: "enemy",
      target: "player",
      targetIndex,
      damage,
      effectiveness,
      text: `${attacker.name} contra-atacou! ${effectivenessText(effectiveness)}`
    });
    if (playerDamageRemaining[targetIndex] <= 0 && playerAfter[targetIndex]?.hp <= 0) {
      events.push({ kind: "faint", side: "player", targetIndex, text: `${target.name} caiu!` });
      const nextIndex = nextAliveAfterIndex(playerAfter, targetIndex);
      if (nextIndex >= 0) {
        events.push({
          kind: "switch",
          side: "player",
          fromIndex: targetIndex,
          toIndex: nextIndex,
          text: `${playerAfter[nextIndex].name} entrou na batalha!`
        });
        playerActiveIndex = nextIndex;
      }
    }
  };

  enemyBefore.forEach((enemy, index) => {
    if (enemyDamageRemaining[index] <= 0) return;
    if (index !== enemyActiveIndex) {
      events.push({
        kind: "switch",
        side: "enemy",
        fromIndex: enemyActiveIndex,
        toIndex: index,
        text: `${opponentName} enviou ${enemy.name}!`
      });
      enemyActiveIndex = index;
    }

    addPlayerHit(index, Math.max(1, Math.round(enemy.maxHp * 0.52)));
    if (!won || index < enemyBefore.length - 1) addEnemyHit();
    addPlayerHit(index, enemyDamageRemaining[index]);
  });

  while (playerDamageRemaining.some((damage) => damage > 0)) {
    addEnemyHit();
    if (events.length > 48) break;
  }

  events.push({ kind: "message", text: won ? "Vitoria! Experiencia distribuida." : "A batalha terminou apertada." });
  return events;
}

function nextDamagedIndex(remaining: number[], team: RuntimePokemon[], preferred: number): number {
  if (remaining[preferred] > 0 && team[preferred]?.hp > 0) return preferred;
  const next = remaining.findIndex((damage, index) => damage > 0 && team[index]?.hp > 0);
  return next >= 0 ? next : preferred;
}

function nextAliveAfterIndex(team: RuntimePokemon[], previousIndex: number): number {
  const afterPrevious = team.findIndex((pokemon, index) => index > previousIndex && pokemon.hp > 0);
  if (afterPrevious >= 0) return afterPrevious;
  return team.findIndex((pokemon) => pokemon.hp > 0);
}

function scoreBattleTeam(team: RuntimePokemon[], opponents: RuntimePokemon[], typeChart: TypeData[]): number {
  const alive = team.filter((pokemon) => pokemon.hp > 0);
  const opposingAlive = opponents.filter((pokemon) => pokemon.hp > 0);
  if (!alive.length) return 0;
  if (!opposingAlive.length) return alive.reduce((sum, pokemon) => sum + scorePokemon(pokemon), 0);

  return alive.reduce((sum, pokemon) => {
    const offense = average(opposingAlive.map((opponent) => getTypeEffectiveness(pokemon.move.type, opponent.types, typeChart, opponent.damageTaken)));
    const incoming = average(opposingAlive.map((opponent) => getTypeEffectiveness(opponent.move.type, pokemon.types, typeChart, pokemon.damageTaken)));
    const sameTypeAttackBonus = pokemon.types.includes(pokemon.move.type) ? 1.18 : 1;
    const offenseMultiplier = clamp(0.58 + offense * 0.36, 0.4, 2.15);
    const defenseMultiplier = clamp(1.22 - incoming * 0.14, 0.74, 1.22);

    return sum + scorePokemon(pokemon) * sameTypeAttackBonus * offenseMultiplier * defenseMultiplier;
  }, 0);
}

function getTypeEffectiveness(moveType: string, defenderTypes: string[], typeChart: TypeData[], damageTaken?: Record<string, number>): number {
  const damageKey = moveType.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  if (damageTaken && damageKey in damageTaken) {
    return damageTaken[damageKey];
  }

  const attackType = typeChart.find((type) => type.english === moveType);
  if (!attackType) return 1;

  return defenderTypes.reduce((multiplier, defenderType) => {
    if (attackType.no_effect.includes(defenderType)) return multiplier * 0;
    if (attackType.effective.includes(defenderType)) return multiplier * 2;
    if (attackType.ineffective.includes(defenderType)) return multiplier * 0.5;
    return multiplier;
  }, 1);
}

function battleDamageScale(effectiveness: number): number {
  if (effectiveness <= 0) return 0.18;
  return clamp(effectiveness, 0.35, 2.4);
}

function effectivenessText(effectiveness: number): string {
  if (effectiveness >= 4) return "Extremamente efetivo!";
  if (effectiveness >= 2) return "Super efetivo!";
  if (effectiveness <= 0) return "Quase nao afetou...";
  if (effectiveness <= 0.25) return "Muito resistido.";
  if (effectiveness < 1) return "Pouco efetivo.";
  return "Dano neutro.";
}

function buildBattleTypeNotes(playerTeam: RuntimePokemon[], enemyTeam: RuntimePokemon[], typeChart: TypeData[]): string[] {
  const playerBest = bestTypeMatchup(playerTeam, enemyTeam, typeChart);
  const enemyBest = bestTypeMatchup(enemyTeam, playerTeam, typeChart);
  const notes: string[] = [];

  if (playerBest && playerBest.effectiveness > 1) {
    notes.push(`${playerBest.attacker.name}: ${playerBest.moveType} ${formatMultiplier(playerBest.effectiveness)} em ${playerBest.defender.name}`);
  }

  if (enemyBest && enemyBest.effectiveness > 1) {
    notes.push(`Cuidado: ${enemyBest.attacker.name} tem ${enemyBest.moveType} ${formatMultiplier(enemyBest.effectiveness)}`);
  }

  if (!notes.length) {
    notes.push("Matchup neutro: levels, HP e itens pesam mais aqui.");
  }

  return notes.slice(0, 2);
}

function bestTypeMatchup(attackerTeam: RuntimePokemon[], defenderTeam: RuntimePokemon[], typeChart: TypeData[]): TypeMatchup | null {
  const aliveAttackers = attackerTeam.filter((pokemon) => pokemon.hp > 0);
  const aliveDefenders = defenderTeam.filter((pokemon) => pokemon.hp > 0);
  let best: TypeMatchup | null = null;

  aliveAttackers.forEach((attacker) => {
    aliveDefenders.forEach((defender) => {
      const effectiveness = getTypeEffectiveness(attacker.move.type, defender.types, typeChart, defender.damageTaken);
      if (!best || effectiveness > best.effectiveness) {
        best = { attacker, defender, moveType: attacker.move.type, effectiveness };
      }
    });
  });

  return best;
}

function formatMultiplier(multiplier: number): string {
  if (multiplier <= 0) return "0x";
  return `${Number.isInteger(multiplier) ? multiplier : multiplier.toFixed(2)}x`;
}

function average(values: number[]): number {
  if (!values.length) return 1;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function scorePokemon(pokemon: RuntimePokemon): number {
  const hpRatio = pokemon.maxHp ? pokemon.hp / pokemon.maxHp : 0;
  const heldBonus = pokemon.heldItem ? getHeldItemBattleBonus(pokemon) : 0;
  return pokemon.level * 12 + statTotal(pokemon.stats) * 0.28 + hpRatio * 55 + heldBonus;
}

function getHeldItemBattleBonus(pokemon: RuntimePokemon): number {
  const itemId = heldItemIdFromName(pokemon.heldItem ?? "");
  if (itemId === "choice-band" && pokemon.move.category === "Physical") return 42;
  if (itemId === "focus-sash" && pokemon.hp === pokemon.maxHp) return 28;
  if (itemId === "shell-bell" && pokemon.hp > 0) return 22;
  if (itemId === "miracle-seed" && pokemon.move.type === "Grass") return 36;
  if (itemId === "twisted-spoon" && pokemon.move.type === "Psychic") return 36;
  if (itemId === "magnet" && pokemon.move.type === "Electric") return 36;
  if (itemId === "hard-stone" && (pokemon.move.type === "Rock" || pokemon.move.type === "Ground")) return 32;
  if (itemId === "mystic-water" && (pokemon.move.type === "Water" || pokemon.move.type === "Ice")) return 32;
  if (itemId === "poison-barb" && pokemon.move.type === "Poison") return 32;
  return 12;
}

function statTotal(stats: BaseStats): number {
  return STAT_KEYS.reduce((sum, key) => sum + Number(stats[key] || 0), 0);
}

function statLabel(key: StatKey): string {
  return (
    {
      HP: "HP",
      Attack: "ATK",
      Defense: "DEF",
      "Sp. Attack": "SP.A",
      "Sp. Defense": "SP.D",
      Speed: "SPD"
    }[key] || key
  );
}

type EvolutionStep = {
  id: number;
  name: string;
  method: string;
};

function getEvolutionChain(pokemonList: PokedexPokemon[], pokemon: PokedexPokemon): EvolutionStep[] {
  let root = pokemon;
  const guard = new Set([pokemon.id]);

  while (root.evolution?.prev?.[0]) {
    const previousId = root.evolution.prev[0];
    const previous = pokemonList.find((item) => item.id === Number(previousId));
    if (!previous || guard.has(previous.id)) break;
    guard.add(previous.id);
    root = previous;
  }

  const chain: EvolutionStep[] = [];
  const visit = (entry: PokedexPokemon, method = "Base") => {
    chain.push({ id: entry.id, name: entry.name.english, method });
    const nextEntries = entry.evolution?.next || [];
    nextEntries.forEach(([nextId, nextMethod]) => {
      const nextPokemon = pokemonList.find((item) => item.id === Number(nextId));
      if (nextPokemon && !chain.some((item) => item.id === nextPokemon.id)) {
        visit(nextPokemon, nextMethod || "Evolui");
      }
    });
  };

  if (root) visit(root);
  return chain;
}

function getPrototypeLocation(pokemon: PokedexPokemon): string {
  const total = statTotal(pokemon.base);
  const habitat = pokemon.habitat && pokemon.habitat !== "Unknown Habitat" ? ` Habitat: ${pokemon.habitat}.` : "";
  const generation = pokemon.generation ? `${pokemon.generation}.` : "National Pokédex.";

  if (pokemon.isLegendary || pokemon.isMythical) {
    return `${generation} Evento especial: aparece em rotas finais, Elite, Battle Tower ou futuros nodes lendarios.${habitat}`;
  }

  if (WILD_STARTER_BLOCKLIST.has(pokemon.id)) {
    return `${generation} Starter: disponivel na tela inicial, nao aparece em captura comum.${habitat}`;
  }

  if (total < 330) return `${generation} Regular mode: Early. Battle Tower: Early.${habitat}`;
  if (total < 410) return `${generation} Regular mode: Early-Middle. Battle Tower: Early-Middle.${habitat}`;
  if (total < 500) return `${generation} Regular mode: Middle. Battle Tower: Middle.${habitat}`;
  return `${generation} Regular mode: Late. Battle Tower: Middle-Late ou Late.${habitat}`;
}

function damageProfileSummary(damageTaken?: Record<string, number>): string[] {
  if (!damageTaken) return [];
  const entries = Object.entries(damageTaken);
  const weak = entries
    .filter(([, multiplier]) => multiplier > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([type, multiplier]) => `${formatTypeName(type)} ${formatMultiplier(multiplier)}`);
  const resist = entries
    .filter(([, multiplier]) => multiplier > 0 && multiplier < 1)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 4)
    .map(([type, multiplier]) => `${formatTypeName(type)} ${formatMultiplier(multiplier)}`);
  const immune = entries
    .filter(([, multiplier]) => multiplier === 0)
    .map(([type]) => formatTypeName(type))
    .slice(0, 4);
  const summary: string[] = [];
  if (weak.length) summary.push(`Fraquezas: ${weak.join(", ")}`);
  if (resist.length) summary.push(`Resiste: ${resist.join(", ")}`);
  if (immune.length) summary.push(`Imune: ${immune.join(", ")}`);
  return summary;
}

function maybeEvolvePokemon(pokemon: RuntimePokemon, db: DbState, force = false): RuntimePokemon {
  const source = db.pokemon.find((entry) => entry.id === pokemon.id);
  const nextEvolution = source?.evolution?.next?.[0];
  if (!source || !nextEvolution) return pokemon;

  const [nextId, method] = nextEvolution;
  const levelMatch = method.match(/Level\s+(\d+)/i);
  const requiredLevel = levelMatch ? Number(levelMatch[1]) : 999;
  if (!force && pokemon.level < requiredLevel) return pokemon;

  const nextSource = db.pokemon.find((entry) => entry.id === Number(nextId));
  if (!nextSource) return pokemon;

  const evolved = makePokemon(db.moves, nextSource, pokemon.level, readProgress().buffs);
  return {
    ...evolved,
    uid: pokemon.uid,
    hp: clamp(pokemon.hp + Math.max(1, evolved.maxHp - pokemon.maxHp), 1, evolved.maxHp),
    shiny: pokemon.shiny,
    heldItem: pokemon.heldItem
  };
}

function recordCapture(progress: ProgressState, pokemon: RuntimePokemon): ProgressState {
  return updateAchievements(
    {
      ...progress,
      caughtIds: uniqueNumbers([...progress.caughtIds, pokemon.id]),
      shinyIds: pokemon.shiny ? uniqueNumbers([...progress.shinyIds, pokemon.id]) : progress.shinyIds
    },
    undefined
  );
}

function updateAchievements(progress: ProgressState, game?: Partial<GameState>): ProgressState {
  let achievements = [...progress.achievements];
  const unlock = (id: string, condition: boolean) => {
    if (condition && !achievements.includes(id)) achievements = [...achievements, id];
  };

  unlock("first-catch", progress.caughtIds.length > 0);
  unlock("first-shiny", progress.shinyIds.length > 0);
  unlock("first-badge", (game?.badges ?? 0) > 0);
  unlock("eight-badges", (game?.badges ?? 0) >= MAX_GYM_MAPS || progress.hallOfFame.some((entry) => entry.badges >= MAX_GYM_MAPS));
  unlock("elite-clear", progress.hallOfFame.some((entry) => entry.runPhase === "elite" && entry.badges >= MAX_GYM_MAPS));
  unlock("full-team", (game?.team?.length ?? 0) >= 6);
  unlock("kanto-clear", progress.hallOfFame.some((entry) => entry.runKind === "kanto"));
  unlock("tower-clear", progress.hallOfFame.some((entry) => entry.runKind === "tower"));
  unlock("mono-type", hasMonoTypeCore(game?.team ?? []));
  unlock("shiny-team", (game?.team ?? []).filter((pokemon) => pokemon.shiny).length >= 3);

  return { ...progress, achievements };
}

function hasMonoTypeCore(team: RuntimePokemon[]): boolean {
  const counts = new Map<string, number>();
  team.forEach((pokemon) => {
    pokemon.types.forEach((type) => counts.set(type, (counts.get(type) ?? 0) + 1));
  });
  return [...counts.values()].some((count) => count >= 4);
}

function makeHallOfFameEntry(game: GameState): HallOfFameEntry {
  return {
    id: `${Date.now()}-${game.seed}`,
    date: new Date().toISOString().slice(0, 10),
    mode: game.mode,
    runKind: game.runKind,
    runPhase: game.runPhase,
    mapIndex: game.mapIndex,
    towerStage: game.towerStage,
    badges: game.badges,
    team: game.team
  };
}

function awardMetaBuff(progress: ProgressState, pokemon?: RuntimePokemon): ProgressState {
  if (!pokemon) return progress;
  const current = progress.buffs[String(pokemon.id)] ?? {};
  const stat = STAT_KEYS.find((key) => (current[key] ?? 0) < 10) ?? "HP";
  return {
    ...progress,
    buffs: {
      ...progress.buffs,
      [String(pokemon.id)]: {
        ...current,
        [stat]: clamp((current[stat] ?? 0) + 1, 0, 10)
      }
    }
  };
}

function getTraitSummary(team: RuntimePokemon[]): Array<{ type: string; tier: number; description: string }> {
  const counts = new Map<string, number>();
  team
    .filter((pokemon) => pokemon.hp > 0)
    .forEach((pokemon) => {
      pokemon.types.forEach((type) => counts.set(type, (counts.get(type) ?? 0) + 1));
    });

  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([type, count]) => ({
      type,
      tier: clamp(count - 1, 1, 10),
      description: `${type} trait ativo com ${count} membros.`
    }))
    .sort((a, b) => b.tier - a.tier);
}

function uniqueNumbers(values: number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

function getRouteForGame(game: GameState): RouteNodeData[] {
  return game.runPhase === "elite" ? ELITE_ROUTE : GYM_ROUTE;
}

function getMaxRouteRow(game: GameState): number {
  return Math.max(...getRouteForGame(game).map((node) => node.row));
}

function getGymProfile(mapIndex: number): GymProfile {
  return GYM_MAPS[clamp(mapIndex, 1, GYM_MAPS.length) - 1] ?? GYM_MAPS[0];
}

function getEliteProfile(routeRow: number): EliteProfile {
  return ELITE_FOUR[clamp(routeRow, 1, ELITE_FOUR.length) - 1] ?? ELITE_FOUR[0];
}

function getRunTitle(game: GameState): string {
  if (game.runKind === "tower") {
    return `Battle Tower ${BATTLE_TOWER_STAGES[game.towerStage - 1]}`;
  }

  if (game.runPhase === "elite") {
    return "Elite Four";
  }

  const gym = getGymProfile(game.mapIndex);
  return `${gym.city} Road`;
}

function getRunSubtitle(game: GameState, maxRouteRow: number): string {
  if (game.runPhase === "elite") {
    return `${game.mode} - Elite ${Math.min(game.routeRow, maxRouteRow)}/${maxRouteRow} - badges ${game.badges}/8`;
  }

  const gym = getGymProfile(game.mapIndex);
  return `${game.mode} - mapa ${game.mapIndex}/8 - ${gym.leader} - etapa ${Math.min(game.routeRow, maxRouteRow)}/${maxRouteRow}`;
}

function getNodePresentation(node: RouteNodeData, game: GameState): { icon: string; label: string; title: string } {
  const meta = NODE_META[node.type];

  if (node.type === "boss" && game.runPhase === "elite") {
    const elite = getEliteProfile(node.row);
    return {
      icon: node.id === "champion" ? "CH" : "E4",
      label: elite.trainer,
      title: `${elite.title}: ${elite.trainer}`
    };
  }

  if (node.type === "boss") {
    const gym = getGymProfile(game.mapIndex);
    return {
      icon: "GYM",
      label: gym.leader,
      title: `${gym.city} Gym - ${gym.badge} Badge`
    };
  }

  if (node.type === "wild") {
    const gym = getGymProfile(game.mapIndex);
    return {
      ...meta,
      label: gym.encounterTypes[0],
      title: `${gym.encounterTypes.join(" / ")} encounters`
    };
  }

  return { ...meta, label: node.label };
}

function getEncounterLevel(game: GameState): number {
  const mapLevel = (game.mapIndex - 1) * 6;
  const rowLevel = game.routeRow * 2;
  const towerBonus = game.runKind === "tower" ? game.towerStage * 2 : 0;
  return clamp(5 + mapLevel + rowLevel + towerBonus + Math.floor(Math.random() * 3), 5, 58);
}

function getBattleLevel(game: GameState, node: RouteNodeData): number {
  if (game.runPhase === "elite") {
    return clamp(52 + game.routeRow * 3 + (node.id === "champion" ? 3 : 0), 52, 70);
  }

  const gymLevel = 10 + game.mapIndex * 6 + game.towerStage;
  const routeLevel = 8 + (game.mapIndex - 1) * 5 + game.routeRow * 2;
  return node.type === "boss" ? clamp(gymLevel, 14, 62) : clamp(routeLevel, 10, 58);
}

function getBattleOpponentName(game: GameState, node: RouteNodeData, fallback: string): string {
  if (node.type !== "boss") return fallback;
  if (game.runPhase === "elite") return getEliteProfile(game.routeRow).trainer;
  return getGymProfile(game.mapIndex).leader;
}

function getHallOfFameTitle(entry: HallOfFameEntry): string {
  if (entry.runKind === "tower") return `Battle Tower ${BATTLE_TOWER_STAGES[entry.towerStage - 1]}`;
  if (entry.runPhase === "elite" || entry.badges >= MAX_GYM_MAPS) return "Indigo Champion Run";
  return `${getGymProfile(entry.mapIndex).city} Run`;
}

function readSavedRun(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.screen !== "run" || !Array.isArray(parsed.team)) return null;
    return normalizeSavedRun(parsed);
  } catch {
    return null;
  }
}

function normalizeSavedRun(parsed: Partial<GameState>): GameState {
  const base = createInitialRunState();
  const modal = parsed.modal?.type === "battle" && (!("enemyTeam" in parsed.modal) || !("events" in parsed.modal)) ? null : parsed.modal ?? null;

  return {
    ...base,
    ...parsed,
    runPhase: parsed.runPhase ?? "gym",
    mapIndex: clamp(parsed.mapIndex ?? Math.max(1, (parsed.badges ?? 0) + 1), 1, MAX_GYM_MAPS),
    eliteStage: clamp(parsed.eliteStage ?? 1, 1, ELITE_FOUR.length),
    towerStage: clamp(parsed.towerStage ?? 1, 1, BATTLE_TOWER_STAGES.length),
    routeRow: clamp(parsed.routeRow ?? 1, 1, 7),
    completedNodes: Array.isArray(parsed.completedNodes) ? parsed.completedNodes : ["start"],
    encounterCache: parsed.encounterCache ?? {},
    bag: { ...base.bag, ...(parsed.bag ?? {}) },
    log: Array.isArray(parsed.log) ? parsed.log : base.log,
    modal,
    settings: readSettings(),
    progress: readProgress(),
    savedRunAvailable: true
  };
}

function readProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as ProgressState;
    return {
      ...defaultProgress(),
      ...parsed,
      caughtIds: Array.isArray(parsed.caughtIds) ? parsed.caughtIds : [],
      shinyIds: Array.isArray(parsed.shinyIds) ? parsed.shinyIds : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame : [],
      buffs: parsed.buffs ?? {}
    };
  } catch {
    return defaultProgress();
  }
}

function writeProgress(progress: ProgressState): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Local storage may be unavailable.
  }
}

function readSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaultSettings();
    return { ...defaultSettings(), ...(JSON.parse(raw) as SettingsState) };
  } catch {
    return defaultSettings();
  }
}

function writeSettings(settings: SettingsState): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Local storage may be unavailable.
  }
}

function makeSeed(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function writeSavedRun(game: GameState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...game,
        savedRunAvailable: true
      })
    );
  } catch {
    // Save failure should not interrupt the run.
  }
}

function clearSavedRun(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be blocked in private browser modes.
  }
}

function routeY(row: number, maxRouteRow: number): number {
  return 90 - (row / maxRouteRow) * 80;
}

function getMapTheme(game: GameState): string {
  if (game.runPhase === "elite") {
    return getEliteProfile(game.routeRow).theme;
  }

  if (game.runKind === "tower") {
    return ["forest", "cave", "gym", "ice", "champion"][game.towerStage - 1] ?? "forest";
  }

  return getGymProfile(game.mapIndex).theme;
}

function spritePath(id: number, shiny = false): string {
  if (id <= GEN_ONE_MAX && !shiny) {
    return `${DATA_ROOT}/images/pokedex/sprites/${padId(id)}.png`;
  }

  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${shiny ? "shiny/" : ""}${id}.png`;
}

function pokedexSprite(pokemon: PokedexPokemon, shiny = false): string {
  if (shiny) return pokemon.shinySpriteUrl ?? spritePath(pokemon.id, true);
  return pokemon.spriteUrl ?? spritePath(pokemon.id);
}

function pokedexSpriteById(pokemonList: PokedexPokemon[], id: number): string {
  const pokemon = pokemonList.find((item) => item.id === id);
  return pokemon ? pokedexSprite(pokemon) : spritePath(id);
}

function pokemonSprite(pokemon: RuntimePokemon): string {
  if (pokemon.shiny) return pokemon.shinySpriteUrl ?? spritePath(pokemon.id, true);
  return pokemon.spriteUrl ?? spritePath(pokemon.id);
}

function padId(id: number): string {
  return String(id).padStart(3, "0");
}

function typeClass(type: string): string {
  return String(type).toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function getHpPercent(pokemon: RuntimePokemon): number {
  if (!pokemon.maxHp) return 0;
  return Math.round((pokemon.hp / pokemon.maxHp) * 100);
}

function hpClass(percent: number): string {
  if (percent <= 25) return "critical";
  if (percent <= 50) return "low";
  return "";
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
