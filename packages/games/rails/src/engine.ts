import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { MAPS } from './maps';
import { railsBot } from './bot';
import {
  CARDS,
  CARD_NAME,
  COLORS,
  STATIONS,
  STATION_POINTS,
  stationPay,
  LONGEST_BONUS,
  ROUTE_POINTS,
  configSchema,
  emptyHand,
  moveSchema,
  setupFor,
  wagonsFor,
  type Card,
  type FinalLine,
  type Hand,
  type MapData,
  type MapId,
  type RailsConfig,
  type RailsMove,
  type RailsView,
  type RouteData,
} from './shared';

export interface RailsState {
  map: MapId;
  players: { id: PlayerId; name: string }[];
  hands: Hand[];
  deck: Card[];
  discard: Card[];
  market: (Card | null)[];
  missionDeck: number[];
  /** Missions gardées par joueur (indices dans la carte). */
  missions: number[][];
  /** Missions proposées à chaque joueur, en attente de tri. */
  offers: (number[] | null)[];
  minKeep: number[];
  owner: (number | null)[];
  /** Gares posées : ville → joueur. */
  stations: Record<string, number>;
  stationsLeft: number[];
  wagons: number[];
  score: number[];
  turn: number;
  phase: 'pick' | 'play' | 'over';
  drew: number;
  tunnel: { route: number; color: Card; locos: number; revealed: Card[]; extra: number } | null;
  lastTurns: number | null;
  passes: number;
  log: { p: number; t: string }[];
  final: FinalLine[] | null;
}

export const railsMeta: GameMeta = {
  id: 'rails',
  name: 'Grandes Lignes',
  tagline: 'Posez vos wagons, reliez vos destinations secrètes : Europe, France des stades, Pays du Sud, Rap Tour, Pop Ville, Pixel Ville ou Terres des Légendes.',
  minPlayers: 2,
  maxPlayers: 5,
  durationMinutes: [30, 75],
  supportsHotseat: true,
  supportsBots: true,
  settings: [
    {
      key: 'map',
      label: 'Carte',
      choices: [
        { value: 'europe', label: 'Europe', hint: 'Lignes doubles, tunnels alpins et ferries.' },
        { value: 'france', label: 'France des stades', hint: 'De stade en stade, avec le coup de houle vers la Corse.' },
        { value: 'sud', label: 'Pays du Sud', hint: 'La Ciotat, Ceyreste, Cassis et les Calanques.' },
        { value: 'rap', label: 'Rap Tour', hint: 'L’Archipel du Son : les artistes sont les gares, les clashs sont des tunnels.' },
        { value: 'pop', label: 'Pop Ville', hint: 'La ville de toutes les séries : de Central Perk à Poudlard, par la Voie 9¾.' },
        { value: 'jeux', label: 'Pixel Ville', hint: 'La ville des jeux vidéo : de Bourg Palette au Nether, par le Battle Bus et le Tuyau vert.' },
        { value: 'legendes', label: 'Terres des Légendes', hint: 'Dieux et monstres de toutes les mythologies : de Camelot au Mont Olympe, par le Bifröst et la barque de Charon.' },
      ],
    },
  ],
  hotseatDefaults: { map: 'europe' },
  rules: [
    'Chacun reçoit des missions secrètes : relier deux villes (ou deux lieux) par ses propres voies. Une mission réussie rapporte ses points en fin de partie, une mission ratée les fait perdre.',
    'À son tour, on fait UNE action : piocher 2 cartes wagon (dans les 5 visibles ou la pioche ; une locomotive visible compte pour les deux), poser une voie en payant autant de cartes de sa couleur que de wagons (voie grise : n’importe quelle couleur, mais toutes identiques), piocher 3 missions et en garder au moins une, ou construire une gare.',
    'Les locomotives sont des jokers. Une voie rapporte 1, 2, 4, 7, 10, 15, 18 ou 21 points selon sa longueur (1 à 8 wagons).',
    'Tunnel : après avoir payé, on retourne 3 cartes de la pioche ; chaque carte de la couleur jouée (ou locomotive) coûte une carte de plus. Ferry : il faut autant de locomotives que d’icônes sur la voie. Coup de houle : ferry, puis 3 cartes retournées où chaque carte bleue ou locomotive coûte une carte de plus. Si on ne peut pas payer, on reprend ses cartes et le tour est perdu.',
    'Gares : à son tour, on peut aussi construire une gare dans une ville libre (une seule gare par ville). Chacun en a 3 : la première coûte 1 carte, la deuxième 2 cartes d’une même couleur, la troisième 3. En fin de partie, chaque gare permet d’emprunter UNE voie d’un adversaire qui part de sa ville pour réussir ses missions (le meilleur choix est fait automatiquement). Chaque gare gardée rapporte 4 points.',
    'Lignes doubles : un même joueur ne peut pas prendre les deux voies ; à 2 ou 3 joueurs, une seule des deux voies est utilisable.',
    'À 2 joueurs, la partie est plus longue : 50 wagons chacun (65 sur les grandes cartes), 6 cartes de départ au lieu de 4 et une pioche plus fournie.',
    'Les wagons restants de chacun sont affichés en haut de l’écran.',
    'Quand un joueur n’a plus que 2 wagons ou moins, chacun (lui compris) joue un dernier tour. On ajoute alors les missions, 4 points par gare gardée et 10 points pour la plus longue ligne continue.',
  ],
};

const mapOf = (s: { map: MapId }): MapData => MAPS[s.map];
const seatOf = (s: RailsState, by: PlayerId) => s.players.findIndex((p) => p.id === by);
const nameOf = (s: RailsState, p: number) => s.players[p]!.name;

function draw(s: RailsState, rng: Rng): Card | null {
  if (!s.deck.length && s.discard.length) {
    s.deck = rng.shuffle(s.discard);
    s.discard = [];
  }
  return s.deck.pop() ?? null;
}

/** Remplit le marché ; 3 locomotives visibles ou plus : on le défausse et on recommence (3 fois au plus). */
function refill(s: RailsState, rng: Rng) {
  for (let tries = 0; tries < 4; tries++) {
    for (let i = 0; i < 5; i++) if (s.market[i] === null) s.market[i] = draw(s, rng);
    const locos = s.market.filter((c) => c === 'L').length;
    if (locos < 3 || tries === 3) return;
    for (const c of s.market) if (c) s.discard.push(c);
    s.market = [null, null, null, null, null];
  }
}

function clone(s: RailsState): RailsState {
  return {
    ...s,
    hands: s.hands.map((h) => ({ ...h })),
    deck: s.deck.slice(),
    discard: s.discard.slice(),
    market: s.market.slice(),
    missionDeck: s.missionDeck.slice(),
    missions: s.missions.map((m) => m.slice()),
    offers: s.offers.map((o) => (o ? o.slice() : null)),
    minKeep: s.minKeep.slice(),
    owner: s.owner.slice(),
    stations: { ...s.stations },
    stationsLeft: s.stationsLeft.slice(),
    wagons: s.wagons.slice(),
    score: s.score.slice(),
    log: s.log.slice(),
  };
}

/** Une voie est-elle libre pour ce joueur (lignes doubles comprises) ? */
export function routeOpen(s: Pick<RailsState, 'owner' | 'players'>, r: RouteData, p: number): boolean {
  if (s.owner[r.id] !== null) return false;
  if (r.twin !== null) {
    const t = s.owner[r.twin];
    if (t !== null && t !== undefined) {
      if (t === p) return false;
      if (s.players.length <= 3) return false;
    }
  }
  return true;
}

function canPay(hand: Hand, r: RouteData, color: Card, locos: number): boolean {
  if (locos < r.locos || locos > r.len) return false;
  if (color === 'L') return locos === r.len && hand.L >= r.len;
  if (r.color !== 'G' && r.color !== color) return false;
  if (locos === r.len) return false;
  return hand.L >= locos && hand[color] >= r.len - locos;
}

/** Les deux villes sont-elles reliées par les voies du joueur ? */
export function connected(owner: (number | null)[], map: MapData, p: number, a: string, b: string, extra: readonly number[] = []): boolean {
  const adj = new Map<string, string[]>();
  for (const r of map.routes)
    if (owner[r.id] === p || extra.includes(r.id)) {
      adj.set(r.a, [...(adj.get(r.a) ?? []), r.b]);
      adj.set(r.b, [...(adj.get(r.b) ?? []), r.a]);
    }
  const seen = new Set([a]);
  const stack = [a];
  while (stack.length) {
    const u = stack.pop()!;
    if (u === b) return true;
    for (const v of adj.get(u) ?? []) if (!seen.has(v)) (seen.add(v), stack.push(v));
  }
  return false;
}

/** Plus longue ligne continue (chaque voie une seule fois), en wagons. */
export function longestPath(owner: (number | null)[], map: MapData, p: number): number {
  const edges = map.routes.filter((r) => owner[r.id] === p);
  const adj = new Map<string, number[]>();
  edges.forEach((r, i) => {
    adj.set(r.a, [...(adj.get(r.a) ?? []), i]);
    adj.set(r.b, [...(adj.get(r.b) ?? []), i]);
  });
  const used = new Array(edges.length).fill(false);
  let best = 0;
  const go = (u: string, len: number) => {
    if (len > best) best = len;
    for (const i of adj.get(u) ?? []) {
      if (used[i]) continue;
      used[i] = true;
      const e = edges[i]!;
      go(e.a === u ? e.b : e.a, len + e.len);
      used[i] = false;
    }
  };
  for (const c of adj.keys()) go(c, 0);
  return best;
}

/**
 * Choix des voies empruntées grâce aux gares : chaque gare du joueur permet d'utiliser UNE voie
 * d'un autre joueur qui part de sa ville. On prend le choix qui rapporte le plus de points de missions.
 */
export function bestBorrow(
  s: Pick<RailsState, 'owner' | 'stations'>,
  map: MapData,
  p: number,
  missions: readonly number[],
): { borrowed: number[]; done: boolean[] } {
  const options: number[][] = Object.entries(s.stations)
    .filter(([, o]) => o === p)
    .map(([city]) => [-1, ...map.routes.filter((r) => (r.a === city || r.b === city) && s.owner[r.id] !== null && s.owner[r.id] !== p).map((r) => r.id)]);
  const evalSet = (extra: number[]) => {
    const done = missions.map((m) => connected(s.owner, map, p, map.missions[m]!.a, map.missions[m]!.b, extra));
    const pts = missions.reduce((x, m, i) => x + (done[i] ? 1 : -1) * map.missions[m]!.pts, 0);
    return { done, pts };
  };
  let best = { borrowed: [] as number[], ...evalSet([]) };
  const go = (i: number, pick: number[]) => {
    if (i === options.length) {
      const extra = pick.filter((x) => x >= 0);
      if (!extra.length) return;
      const r = evalSet(extra);
      if (r.pts > best.pts) best = { borrowed: extra, ...r };
      return;
    }
    for (const o of options[i]!) go(i + 1, [...pick, o]);
  };
  go(0, []);
  return { borrowed: best.borrowed, done: best.done };
}

function finish(s: RailsState): RailsState {
  const map = mapOf(s);
  const longs = s.players.map((_, p) => longestPath(s.owner, map, p));
  const top = Math.max(...longs);
  const final: FinalLine[] = s.players.map((_, p) => {
    const done: { m: number; pts: number }[] = [];
    const failed: { m: number; pts: number }[] = [];
    const ms = s.missions[p]!;
    const b = bestBorrow(s, map, p, ms);
    ms.forEach((m, i) => (b.done[i] ? done : failed).push({ m, pts: map.missions[m]!.pts }));
    const bonus = top > 0 && longs[p] === top ? LONGEST_BONUS : 0;
    const stations = s.stationsLeft[p]! * STATION_POINTS;
    const total = s.score[p]! + done.reduce((x, y) => x + y.pts, 0) - failed.reduce((x, y) => x + y.pts, 0) + bonus + stations;
    return { routes: s.score[p]!, missionsDone: done, missionsFailed: failed, longest: longs[p]!, bonus, stations, borrowed: b.borrowed, total };
  });
  return { ...s, phase: 'over', final, tunnel: null };
}

/** Fin du tour du joueur courant : dernier tour, passage au suivant. */
function endTurn(s: RailsState): RailsState {
  const p = s.turn;
  s.drew = 0;
  s.tunnel = null;
  if (s.lastTurns !== null) {
    s.lastTurns -= 1;
    if (s.lastTurns <= 0) return finish(s);
  } else if (s.wagons[p]! <= 2) {
    s.lastTurns = s.players.length;
    s.log.push({ p, t: `n’a plus que ${s.wagons[p]} wagon${s.wagons[p]! > 1 ? 's' : ''} : dernier tour pour tout le monde` });
  }
  s.turn = (p + 1) % s.players.length;
  return s;
}

function place(s: RailsState, p: number, r: RouteData, color: Card, locos: number) {
  s.owner[r.id] = p;
  s.wagons[p] = s.wagons[p]! - r.len;
  s.score[p] = s.score[p]! + (ROUTE_POINTS[r.len] ?? r.len * 2);
  const how = color === 'L' ? `${locos} locomotive${locos > 1 ? 's' : ''}` : `${r.len - locos} ${CARD_NAME[color]}${locos ? ` + ${locos} loco` : ''}`;
  s.log.push({ p, t: `pose ${r.a} – ${r.b} (${r.len} wagon${r.len > 1 ? 's' : ''}, ${how})` });
}

function canDrawAny(s: RailsState) {
  return s.deck.length + s.discard.length > 0 || s.market.some((c) => c !== null);
}

export function canClaimAny(s: RailsState, p: number): boolean {
  const map = mapOf(s);
  return map.routes.some((r) => routeOpen(s, r, p) && s.wagons[p]! >= r.len && CARDS.some((c) => [...Array(r.len + 1).keys()].some((l) => canPay(s.hands[p]!, r, c, l))));
}

function canStationAny(s: RailsState, p: number): boolean {
  const left = s.stationsLeft[p]!;
  if (left <= 0 || stationPay(STATIONS - left + 1, s.hands[p]!).length === 0) return false;
  return Object.keys(mapOf(s).cities).some((c) => s.stations[c] === undefined);
}

function validateInner(s: RailsState, p: number, mv: RailsMove): string | null {
  const map = mapOf(s);
  if (mv.t === 'keep') {
    const offer = s.offers[p];
    if (!offer) return 'Aucune mission à trier.';
    if (new Set(mv.keep).size !== mv.keep.length || mv.keep.some((m) => !offer.includes(m))) return 'Choix de missions invalide.';
    if (mv.keep.length < s.minKeep[p]!) return `Garde au moins ${s.minKeep[p]} mission${s.minKeep[p]! > 1 ? 's' : ''}.`;
    return null;
  }
  if (s.phase !== 'play') return 'Attends que tout le monde ait choisi ses missions.';
  if (s.turn !== p) return 'Ce n’est pas ton tour.';
  if (s.offers[p]) return 'Trie d’abord tes missions.';
  if (s.tunnel) {
    if (mv.t !== 'tunnel') return 'Décide d’abord si tu paies le supplément.';
    if (!mv.accept) return null;
    const t = s.tunnel;
    if (mv.locos > t.extra) return 'Trop de locomotives.';
    const h = s.hands[p]!;
    if (t.color === 'L') return mv.locos === t.extra && h.L >= t.extra ? null : 'Pas assez de locomotives.';
    return h.L >= mv.locos && h[t.color] >= t.extra - mv.locos ? null : 'Tu n’as pas les cartes pour payer le supplément.';
  }
  switch (mv.t) {
    case 'tunnel':
      return 'Aucun tunnel en cours.';
    case 'drawDeck':
      if (!s.deck.length && !s.discard.length) return 'La pioche est vide.';
      return null;
    case 'drawMarket': {
      const c = s.market[mv.i];
      if (!c) return 'Il n’y a pas de carte ici.';
      if (c === 'L' && s.drew > 0) return 'Une locomotive visible ne se prend qu’en première carte.';
      return null;
    }
    case 'drawMissions':
      if (s.drew > 0) return 'Tu as déjà commencé à piocher des cartes.';
      return s.missionDeck.length ? null : 'Il n’y a plus de missions.';
    case 'claim': {
      if (s.drew > 0) return 'Tu as déjà commencé à piocher des cartes.';
      const r = map.routes[mv.route];
      if (!r) return 'Voie inconnue.';
      if (!routeOpen(s, r, p)) return r.twin !== null && s.owner[r.twin] !== null ? 'Cette voie double n’est plus disponible.' : 'Cette voie est déjà prise.';
      if (s.wagons[p]! < r.len) return 'Il ne te reste pas assez de wagons.';
      return canPay(s.hands[p]!, r, mv.color, mv.locos) ? null : 'Tu n’as pas les cartes pour cette voie.';
    }
    case 'station': {
      if (s.drew > 0) return 'Tu as déjà commencé à piocher des cartes.';
      if (!map.cities[mv.city]) return 'Ville inconnue.';
      if (s.stations[mv.city] !== undefined) return 'Il y a déjà une gare ici.';
      const left = s.stationsLeft[p]!;
      if (left <= 0) return 'Tu as posé toutes tes gares.';
      const n = STATIONS - left + 1;
      return stationPay(n, s.hands[p]!).some((o) => o.color === mv.color && o.locos === mv.locos) ? null : `Il faut ${n} carte${n > 1 ? 's' : ''} d’une même couleur pour cette gare.`;
    }
    case 'pass':
      if (s.drew > 0) return null;
      if (canDrawAny(s) || s.missionDeck.length || canClaimAny(s, p) || canStationAny(s, p)) return 'Tu peux encore jouer : passer n’est pas permis.';
      return null;
  }
  return 'Coup inconnu.';
}

function applyInner(s0: RailsState, p: number, mv: RailsMove, rng: Rng): RailsState {
  const s = clone(s0);
  const map = mapOf(s);
  const hand = s.hands[p]!;
  if (mv.t !== 'pass') s.passes = 0;
  switch (mv.t) {
    case 'keep': {
      const offer = s.offers[p]!;
      s.missions[p]!.push(...mv.keep);
      const back = offer.filter((m) => !mv.keep.includes(m) && !map.missions[m]!.long);
      s.missionDeck.unshift(...back);
      s.offers[p] = null;
      s.log.push({ p, t: `garde ${mv.keep.length} mission${mv.keep.length > 1 ? 's' : ''}` });
      if (s.phase === 'pick') {
        if (s.offers.every((o) => o === null)) s.phase = 'play';
        return s;
      }
      return endTurn(s);
    }
    case 'drawDeck': {
      const c = draw(s, rng);
      if (c) hand[c] += 1;
      s.drew += 1;
      if (s.drew === 1) s.log.push({ p, t: 'pioche des cartes' });
      if (s.drew >= 2 || (!s.deck.length && !s.discard.length && !s.market.some((x) => x && x !== 'L'))) return endTurn(s);
      return s;
    }
    case 'drawMarket': {
      const c = s.market[mv.i]!;
      hand[c] += 1;
      s.market[mv.i] = null;
      refill(s, rng);
      s.log.push({ p, t: `prend une carte ${CARD_NAME[c]} visible` });
      if (c === 'L') return endTurn(s);
      s.drew += 1;
      if (s.drew >= 2 || (!s.deck.length && !s.discard.length && !s.market.some((x) => x && x !== 'L'))) return endTurn(s);
      return s;
    }
    case 'drawMissions': {
      const got = s.missionDeck.splice(Math.max(0, s.missionDeck.length - 3));
      s.offers[p] = got.reverse();
      s.minKeep[p] = 1;
      s.log.push({ p, t: 'pioche des missions' });
      return s;
    }
    case 'claim': {
      const r = map.routes[mv.route]!;
      const color = mv.color;
      // Paiement.
      hand.L -= mv.locos;
      if (color !== 'L') hand[color] -= r.len - mv.locos;
      const paid: Card[] = [...Array(mv.locos).fill('L'), ...(color !== 'L' ? Array(r.len - mv.locos).fill(color) : [])];
      if (r.kind === 't' || r.kind === 'h') {
        const revealed: Card[] = [];
        for (let i = 0; i < 3; i++) {
          const c = draw(s, rng);
          if (c) revealed.push(c);
        }
        s.discard.push(...revealed);
        const extra = revealed.filter((c) => c === 'L' || (r.kind === 't' ? c === color : c === 'B')).length;
        if (extra > 0) {
          // Les cartes déjà payées restent de côté pendant la décision.
          s.tunnel = { route: r.id, color, locos: mv.locos, revealed, extra };
          s.log.push({ p, t: `tente ${r.kind === 't' ? 'le tunnel' : 'la traversée'} ${r.a} – ${r.b} : ${extra} carte${extra > 1 ? 's' : ''} de plus à payer` });
          return s;
        }
      }
      s.discard.push(...paid);
      place(s, p, r, color, mv.locos);
      return endTurn(s);
    }
    case 'station': {
      const n = STATIONS - s.stationsLeft[p]! + 1;
      hand.L -= mv.locos;
      if (mv.color !== 'L') hand[mv.color] -= n - mv.locos;
      s.discard.push(...Array(mv.locos).fill('L'), ...(mv.color !== 'L' ? Array(n - mv.locos).fill(mv.color) : []));
      s.stations[mv.city] = p;
      s.stationsLeft[p] = s.stationsLeft[p]! - 1;
      s.log.push({ p, t: `construit une gare à ${mv.city} (${n} carte${n > 1 ? 's' : ''})` });
      return endTurn(s);
    }
    case 'tunnel': {
      const t = s.tunnel!;
      const r = map.routes[t.route]!;
      const paid: Card[] = [...Array(t.locos).fill('L'), ...(t.color !== 'L' ? Array(r.len - t.locos).fill(t.color) : [])];
      if (mv.accept) {
        hand.L -= mv.locos;
        if (t.color !== 'L') hand[t.color] -= t.extra - mv.locos;
        s.discard.push(...paid, ...Array(mv.locos).fill('L'), ...(t.color !== 'L' ? Array(t.extra - mv.locos).fill(t.color) : []));
        place(s, p, r, t.color, t.locos + mv.locos);
      } else {
        for (const c of paid) hand[c] += 1;
        s.log.push({ p, t: `renonce : ${r.kind === 't' ? 'le tunnel reste fermé' : 'le bateau reste à quai'}` });
      }
      return endTurn(s);
    }
    case 'pass': {
      s.passes += 1;
      s.log.push({ p, t: 'passe son tour' });
      if (s.passes >= s.players.length * 2) return finish(s);
      return endTurn(s);
    }
  }
}

export const rails: GameModule<RailsState, RailsMove, RailsView, RailsConfig> = {
  meta: railsMeta,
  configSchema,
  defaultConfig: { map: 'europe' },
  moveSchema,

  setup(players: PlayerInfo[], config, rng) {
    const map = MAPS[config.map];
    const order = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    const n = order.length;
    const kit = setupFor(n);
    const cards: Card[] = [];
    for (const c of COLORS) for (let i = 0; i < kit.perColor; i++) cards.push(c);
    for (let i = 0; i < kit.locos; i++) cards.push('L');
    const total = map.routes.reduce((x, r) => x + (r.twin !== null && r.twin < r.id ? 0 : r.len), 0);
    const s: RailsState = {
      map: config.map,
      players: order,
      hands: order.map(() => emptyHand()),
      deck: rng.shuffle(cards),
      discard: [],
      market: [null, null, null, null, null],
      missionDeck: rng.shuffle(map.missions.map((m, i) => (m.long ? -1 : i)).filter((i) => i >= 0)),
      missions: order.map(() => []),
      offers: order.map(() => null),
      minKeep: order.map(() => 2),
      owner: map.routes.map(() => null),
      stations: {},
      stationsLeft: order.map(() => STATIONS),
      wagons: order.map(() => wagonsFor(total, n)),
      score: order.map(() => 0),
      turn: 0,
      phase: 'pick',
      drew: 0,
      tunnel: null,
      lastTurns: null,
      passes: 0,
      log: [],
      final: null,
    };
    for (let i = 0; i < kit.hand; i++) for (const h of s.hands) h[s.deck.pop()!] += 1;
    refill(s, rng);
    const longs = rng.shuffle(map.missions.map((m, i) => (m.long ? i : -1)).filter((i) => i >= 0));
    s.offers = order.map((_, p) => {
      const o = s.missionDeck.splice(Math.max(0, s.missionDeck.length - 3)).reverse();
      const l = longs[p];
      return l !== undefined ? [l, ...o] : o;
    });
    return s;
  },

  expectedActors(s) {
    if (s.phase === 'over') return [];
    if (s.phase === 'pick') return s.players.filter((_, i) => s.offers[i]).map((p) => p.id);
    return [s.players[s.turn]!.id];
  },

  validate(s, by, mv) {
    const p = seatOf(s, by);
    if (p < 0) return 'Tu ne joues pas dans cette partie.';
    if (s.phase === 'over') return 'La partie est terminée.';
    return validateInner(s, p, mv);
  },

  apply(s, by, mv, rng) {
    return applyInner(s, seatOf(s, by), mv, rng);
  },

  view(s, viewer) {
    const map = mapOf(s);
    const me = viewer ? seatOf(s, viewer) : -1;
    const mine = me >= 0 ? me : null;
    const status = (p: number) => {
      const b = bestBorrow(s, map, p, s.missions[p]!);
      return s.missions[p]!.map((m, i) => ({ m, done: b.done[i]! }));
    };
    return {
      map: s.map,
      players: s.players.map((pl, i) => ({
        id: pl.id,
        name: pl.name,
        wagons: s.wagons[i]!,
        score: s.score[i]!,
        cards: CARDS.reduce((x, c) => x + s.hands[i]![c], 0),
        missions: s.missions[i]!.length,
        stations: s.stationsLeft[i]!,
      })),
      stations: s.stations,
      me: mine,
      hand: mine !== null ? { ...s.hands[mine]! } : null,
      missions: mine !== null ? status(mine) : null,
      offer: mine !== null ? s.offers[mine] ?? null : null,
      minKeep: mine !== null ? s.minKeep[mine]! : 0,
      choosing: s.offers.map((o) => o !== null),
      market: s.market,
      deck: s.deck.length,
      discard: s.discard.length,
      missionDeck: s.missionDeck.length,
      owner: s.owner,
      turn: s.turn,
      phase: s.phase,
      drew: s.drew,
      tunnel: s.tunnel,
      lastTurns: s.lastTurns,
      log: s.log.slice(-60),
      final: s.final,
      allMissions: s.phase === 'over' ? s.players.map((_, p) => status(p)) : null,
    };
  },

  result(s) {
    if (s.phase !== 'over' || !s.final) return null;
    const best = Math.max(...s.final.map((f) => f.total));
    const winners = s.players.filter((_, i) => s.final![i]!.total === best);
    return {
      winners: winners.map((w) => w.id),
      title: winners.length > 1 ? `Égalité : ${winners.map((w) => w.name).join(', ')}` : `${winners[0]!.name} gagne`,
      detail: s.players.map((pl, i) => `${pl.name} ${s.final![i]!.total} pts`).join(' · '),
    };
  },

  bot: railsBot,

  hotseat: {
    needsPrivacy: (s) => s.phase !== 'over',
  },
};
