import type { PlayerId, Rng } from '@arcade/game-sdk';
import { MAPS } from './maps';
import { CARDS, COLORS, STATIONS, payOptions, stationPay, type Card, type Hand, type MapData, type RailsMove, type RailsView, type RouteData } from './shared';

function open(v: RailsView, r: RouteData, p: number): boolean {
  if (v.owner[r.id] !== null) return false;
  if (r.twin !== null) {
    const t = v.owner[r.twin];
    if (t !== null && t !== undefined && (t === p || v.players.length <= 3)) return false;
  }
  return true;
}

/** Plus court chemin (en wagons) entre deux villes, en ne passant que par des voies libres ou à soi. */
function path(v: RailsView, map: MapData, p: number, a: string, b: string, others = false): { cost: number; routes: RouteData[] } | null {
  const dist = new Map<string, number>([[a, 0]]);
  const prev = new Map<string, RouteData>();
  const todo = new Set([a]);
  const done = new Set<string>();
  while (todo.size) {
    let u = '';
    let best = Infinity;
    for (const x of todo) if (dist.get(x)! < best) (best = dist.get(x)!, (u = x));
    todo.delete(u);
    done.add(u);
    if (u === b) break;
    for (const r of map.routes) {
      if (r.a !== u && r.b !== u) continue;
      const w = r.a === u ? r.b : r.a;
      if (done.has(w)) continue;
      const mine = v.owner[r.id] === p;
      const viaStation = v.owner[r.id] !== null && !mine && (v.stations[r.a] === p || v.stations[r.b] === p);
      const theirs = (others || viaStation) && v.owner[r.id] !== null && !mine;
      if (!mine && !theirs && !open(v, r, p)) continue;
      const d = best + (mine ? 0 : viaStation ? 1 : theirs ? 8 : r.len + 0.5);
      if (d < (dist.get(w) ?? Infinity)) (dist.set(w, d), prev.set(w, r), todo.add(w));
    }
  }
  if (!dist.has(b)) return null;
  const routes: RouteData[] = [];
  for (let c = b; c !== a; ) {
    const r = prev.get(c)!;
    if (v.owner[r.id] === null) routes.push(r);
    else if (v.owner[r.id] !== p && !(v.stations[r.a] === p || v.stations[r.b] === p)) routes.push(r);
    c = r.a === c ? r.b : r.a;
  }
  return { cost: dist.get(b)!, routes };
}

function payment(r: RouteData, hand: Hand): { color: Card; locos: number } | null {
  const opts = payOptions(r, hand);
  if (!opts.length) return null;
  // Garde la couleur dont on a le plus, en dépensant le moins de locomotives.
  return opts.sort((x, y) => x.locos - y.locos || hand[y.color] - hand[x.color])[0]!;
}

export function railsBot(v: RailsView, me: PlayerId, rng: Rng): RailsMove | null {
  const p = v.players.findIndex((x) => x.id === me);
  if (p < 0 || v.phase === 'over' || !v.hand) return null;
  const map = MAPS[v.map];
  const hand = v.hand;
  const wagons = v.players[p]!.wagons;

  if (v.offer) {
    const scored = v.offer
      .map((m) => {
        const md = map.missions[m]!;
        const pp = path(v, map, p, md.a, md.b);
        return { m, cost: pp ? pp.cost : 999, pts: md.pts };
      })
      .sort((x, y) => x.cost - x.pts / 2 - (y.cost - y.pts / 2));
    const keep = scored.filter((x, i) => i < v.minKeep || (x.cost < 999 && x.cost <= x.pts + 3 && x.cost < wagons / 2)).map((x) => x.m);
    return { t: 'keep', keep };
  }
  if (v.phase !== 'play' || v.turn !== p) return null;

  if (v.tunnel) {
    const t = v.tunnel;
    if (t.color === 'L') return hand.L >= t.extra ? { t: 'tunnel', accept: true, locos: t.extra } : { t: 'tunnel', accept: false, locos: 0 };
    const col = Math.min(hand[t.color], t.extra);
    const locos = t.extra - col;
    return hand.L >= locos ? { t: 'tunnel', accept: true, locos } : { t: 'tunnel', accept: false, locos: 0 };
  }

  // Voies utiles pour mes missions pas encore réussies.
  const need = new Map<number, RouteData>();
  for (const { m, done } of v.missions ?? []) {
    if (done) continue;
    const md = map.missions[m]!;
    const pp = path(v, map, p, md.a, md.b);
    if (pp) for (const r of pp.routes) need.set(r.id, r);
  }
  const needed = [...need.values()].filter((r) => r.len <= wagons);

  // Mission bloquée par un adversaire : une gare permet d'emprunter sa voie.
  const left = v.players[p]!.stations;
  if (v.drew === 0 && left > 0) {
    const n = STATIONS - left + 1;
    const pay = stationPay(n, hand)[0];
    if (pay) {
      for (const { m, done } of v.missions ?? []) {
        if (done) continue;
        const md = map.missions[m]!;
        if (path(v, map, p, md.a, md.b)) continue;
        const pp = path(v, map, p, md.a, md.b, true);
        const theirs = pp?.routes.find((r) => v.owner[r.id] !== null);
        if (!theirs) continue;
        const city = [theirs.a, theirs.b].find((c) => v.stations[c] === undefined);
        if (city) return { t: 'station', city, ...pay };
      }
    }
  }
  const totalCards = CARDS.reduce((x, c) => x + hand[c], 0);

  if (v.drew === 0) {
    const claimable = needed
      .map((r) => ({ r, pay: payment(r, hand) }))
      .filter((x) => x.pay)
      .sort((x, y) => y.r.len - x.r.len);
    if (claimable.length) {
      const { r, pay } = claimable[0]!;
      return { t: 'claim', route: r.id, ...pay! };
    }
    const any = () =>
      map.routes
        .filter((r) => open(v, r, p) && r.len <= wagons)
        .map((r) => ({ r, pay: payment(r, hand) }))
        .filter((x) => x.pay)
        .sort((x, y) => y.r.len - x.r.len)[0];
    // Rien à construire pour les missions : nouvelles missions, ou on pose ce qu'on peut.
    if (!needed.length) {
      if (v.missionDeck > 0 && wagons > 12 && v.lastTurns === null) return { t: 'drawMissions' };
      const a = any();
      if (a) return { t: 'claim', route: a.r.id, ...a.pay! };
    }
    if (totalCards > 14 || v.lastTurns !== null || (v.deck + v.discard === 0 && !v.market.some((c) => c))) {
      const a = any();
      if (a) return { t: 'claim', route: a.r.id, ...a.pay! };
    }
  }

  // Pioche : d'abord une couleur utile visible, sinon la pioche.
  const want = new Set<Card>();
  for (const r of needed) if (r.color === 'G') COLORS.forEach((c) => want.add(c));
  else want.add(r.color);
  const useful = v.market.findIndex((c) => c && c !== 'L' && want.has(c) && (want.size < 8 || hand[c] > 0));
  if (useful >= 0) return { t: 'drawMarket', i: useful };
  if (v.drew === 0 && rng.int(3) === 0) {
    const loco = v.market.indexOf('L');
    if (loco >= 0) return { t: 'drawMarket', i: loco };
  }
  if (v.deck + v.discard > 0) return { t: 'drawDeck' };
  const anyCard = v.market.findIndex((c) => c && (c !== 'L' || v.drew === 0));
  if (anyCard >= 0) return { t: 'drawMarket', i: anyCard };
  if (v.drew === 0) {
    if (v.missionDeck > 0) return { t: 'drawMissions' };
    const r = map.routes.find((r) => open(v, r, p) && r.len <= wagons && payment(r, hand));
    if (r) return { t: 'claim', route: r.id, ...payment(r, hand)! };
    const pay = left > 0 ? stationPay(STATIONS - left + 1, hand)[0] : undefined;
    const city = Object.keys(map.cities).find((c) => v.stations[c] === undefined);
    if (pay && city) return { t: 'station', city, ...pay };
  }
  return { t: 'pass' };
}
