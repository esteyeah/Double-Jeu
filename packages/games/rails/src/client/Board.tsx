'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { BoardProps } from '@arcade/game-sdk';
import { sfx } from '@arcade/tabletop';
import { MAPS } from '../maps';
import { BG as EU_BG, OVERLAY as EU_OV } from '../maps/europe';
import { BG as FR_BG, OVERLAY as FR_OV } from '../maps/france';
import { BG as SUD_BG, OVERLAY as SUD_OV } from '../maps/sud';
import { BG as RAP_BG, OVERLAY as RAP_OV } from '../maps/rap';
import { BG as POP_BG, OVERLAY as POP_OV } from '../maps/pop';
import { BG as JEUX_BG, OVERLAY as JEUX_OV } from '../maps/jeux';
import { BG as LEG_BG, OVERLAY as LEG_OV } from '../maps/legendes';
import {
  CARDS,
  CARD_HEX,
  CARD_NAME,
  PLAYER_HEX,
  ROUTE_POINTS,
  STATIONS,
  STATION_POINTS,
  payOptions,
  stationPay,
  type Card,
  type MapData,
  type MapId,
  type RailsMove,
  type RailsView,
  type RouteData,
} from '../shared';
import { RAILS_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<RailsView, RailsMove>;

const ART: Record<MapId, { bg: string; ov: string; rx: number; stroke: string }> = {
  europe: { bg: EU_BG, ov: EU_OV, rx: 2, stroke: '#0B1428' },
  france: { bg: FR_BG, ov: FR_OV, rx: 3, stroke: '#F4F1E6' },
  sud: { bg: SUD_BG, ov: SUD_OV, rx: 4, stroke: '#FFF8EA' },
  rap: { bg: RAP_BG, ov: RAP_OV, rx: 2, stroke: '#2A1B4A' },
  pop: { bg: POP_BG, ov: POP_OV, rx: 2, stroke: '#23324A' },
  jeux: { bg: JEUX_BG, ov: JEUX_OV, rx: 2, stroke: '#1F2340' },
  legendes: { bg: LEG_BG, ov: LEG_OV, rx: 2.5, stroke: '#2B1E12' },
};

const TrainGlyph = ({ size = 22, color = '#fff' }: { size?: number; color?: string }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 30 21" aria-hidden="true">
    <path d="M3 4h15v10H3zM18 7h6l3 4v3h-9z" fill={color} opacity=".9" />
    <circle cx="7" cy="17" r="2.6" fill={color} />
    <circle cx="14" cy="17" r="2.6" fill={color} />
    <circle cx="23" cy="17" r="2.6" fill={color} />
  </svg>
);

function CardView({ c, n, onClick, off, title }: { c: Card | null; n?: number; onClick?: () => void; off?: boolean; title?: string }) {
  if (!c) return <div className="rl-card empty" />;
  const dark = c === 'W' || c === 'J';
  return (
    <button
      type="button"
      className={`rl-card ${c === 'L' ? 'loco' : ''} ${onClick && !off ? 'btn' : ''} ${off ? 'off' : ''}`}
      style={{ background: CARD_HEX[c], color: dark ? '#222' : '#fff', textShadow: dark ? 'none' : undefined }}
      onClick={off ? undefined : onClick}
      disabled={!onClick || off}
      title={title ?? CARD_NAME[c]}
    >
      <TrainGlyph color={dark ? '#333' : '#fff'} />
      {n !== undefined ? n : ''}
    </button>
  );
}

const Chip = ({ c }: { c: Card }) => <span className={`rl-chip ${c === 'L' ? 'loco' : ''}`} style={{ background: CARD_HEX[c] }} title={CARD_NAME[c]} />;

function routeOpen(v: RailsView, r: RouteData, p: number | null): boolean {
  if (v.owner[r.id] !== null) return false;
  if (r.twin !== null) {
    const t = v.owner[r.twin];
    if (t !== null && t !== undefined && (t === p || v.players.length <= 3)) return false;
  }
  return true;
}

/** Wagons restants d'un joueur : nombre et jauge, qui s'alarme quand la fin approche. */
function WagonGauge({ left, start, color }: { left: number; start: number; color: string }) {
  const label = `${left} wagon${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''} sur ${start}`;
  return (
    <span className={`rl-wag ${left <= 5 ? 'low' : left <= 12 ? 'mid' : ''}`} title={label} aria-label={label} role="img">
      <span className="n">
        🚃 <b>{left}</b> wagon{left > 1 ? 's' : ''}
      </span>
      <span className="bar">
        <i style={{ width: `${start ? (left / start) * 100 : 0}%`, background: color }} />
      </span>
    </span>
  );
}

function RouteShape({ r, v, map, me, can, onPick, fresh }: { r: RouteData; v: RailsView; map: MapData; me: number | null; can: boolean; onPick: () => void; fresh: boolean }) {
  const own = v.owner[r.id];
  const art = ART[v.map];
  const w = map.wagonW;
  const dead = own === null && !routeOpen(v, r, me) && !(me === null && r.twin !== null && v.owner[r.twin] !== null && v.players.length > 3);
  const fill = own !== null && own !== undefined ? PLAYER_HEX[own]! : CARD_HEX[r.color];
  const ferry = r.kind === 'f' || r.kind === 'h';
  return (
    <g className={`rl-route ${can ? 'can' : ''} ${dead ? 'dead' : ''} ${fresh ? 'claimed' : ''}`} onClick={can ? onPick : undefined}>
      <title>{`${r.a} – ${r.b} · ${r.len} wagon${r.len > 1 ? 's' : ''}${r.kind === 't' ? ' · tunnel' : ''}${r.kind === 'f' ? ` · ferry (${r.locos} loco)` : ''}${r.kind === 'h' ? ' · coup de houle' : ''} · ${ROUTE_POINTS[r.len]} pts`}</title>
      {r.slots.map(([x, y, a, len], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} className="rl-slot">
          <rect
            x={-len / 2}
            y={-w / 2}
            width={len}
            height={w}
            rx={art.rx}
            fill={fill}
            stroke={own !== null ? '#fff' : art.stroke}
            strokeWidth={own !== null ? 2 : 1.6}
            strokeDasharray={ferry && own === null ? '5 3' : undefined}
          />
          {own === null && ferry && i < r.locos && (
            <g>
              <circle r={w * 0.32} fill="#fff" opacity=".9" />
              <circle r={w * 0.2} fill="#8E7CC3" />
            </g>
          )}
          {own === null && r.kind === 'h' && i >= r.locos && (
            <path d={`M${-len / 4} 0 q${len / 8} ${-w / 3} ${len / 4} 0 t${len / 4} 0`} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".85" />
          )}
          {own !== null && own !== undefined && (
            <g fill="rgba(255,255,255,.75)">
              <rect x={-len / 2 + 3} y={-w / 2 + 2.5} width={len - 6} height={w * 0.28} rx="1.5" />
              <circle cx={-len / 4} cy={w / 2 - 1} r={w * 0.16} fill="#111" />
              <circle cx={len / 4} cy={w / 2 - 1} r={w * 0.16} fill="#111" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}

export default function RailsBoard({ view: v, actingAs, sendMove }: Props) {
  const map = MAPS[v.map];
  const art = ART[v.map];
  const me = v.me;
  const myTurn = me !== null && v.phase === 'play' && v.turn === me && actingAs !== null && v.players[me]?.id === actingAs;
  const free = myTurn && !v.tunnel && !v.offer;
  const hand = v.hand;
  const [claim, setClaim] = useState<RouteData | null>(null);
  const [gare, setGare] = useState<string | null>(null);
  const [keep, setKeep] = useState<number[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const offerKey = v.offer?.join(',') ?? '';
  const [offerMin, setOfferMin] = useState(false);
  useEffect(() => {
    setKeep(v.offer ? v.offer.slice() : []);
    setOfferMin(false);
  }, [offerKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Voies posées depuis le dernier affichage : petite animation.
  const prev = useRef<(number | null)[]>(v.owner);
  const fresh = useMemo(() => {
    const s = new Set<number>();
    v.owner.forEach((o, i) => o !== null && prev.current[i] === null && s.add(i));
    return s;
  }, [v.owner]);
  useEffect(() => {
    if (fresh.size) sfx.clank();
    prev.current = v.owner;
  }, [v.owner, fresh]);
  useEffect(() => {
    if (v.phase === 'over') sfx.fanfare();
  }, [v.phase]);

  // Annonce du dernier tour, au moment où il se déclenche.
  const last = v.lastTurns !== null && v.phase === 'play';
  const trigger = last ? [...v.log].reverse().find((l) => l.t.includes('dernier tour')) : undefined;
  const [lastPop, setLastPop] = useState(false);
  const wasLast = useRef(last);
  useEffect(() => {
    if (last && !wasLast.current) {
      setLastPop(true);
      sfx.bell(0, 523, 0.14);
      sfx.bell(0.25, 392, 0.14);
      const t = window.setTimeout(() => setLastPop(false), 4500);
      wasLast.current = last;
      return () => window.clearTimeout(t);
    }
    wasLast.current = last;
  }, [last]);

  const send = (m: RailsMove) => {
    sfx.click();
    sendMove(m);
  };

  const canClaim = (r: RouteData) =>
    free && v.drew === 0 && me !== null && hand !== null && routeOpen(v, r, me) && v.players[me]!.wagons >= r.len && payOptions(r, hand).length > 0;

  const stationsLeft = me !== null ? v.players[me]!.stations : 0;
  const stationCost = STATIONS - stationsLeft + 1;
  const canStation = free && v.drew === 0 && hand !== null && stationsLeft > 0 && stationPay(stationCost, hand).length > 0;

  const targets = new Set<string>();
  const missionList = v.missions ?? [];
  const choosing = v.offer !== null && actingAs !== null && me !== null && v.players[me]?.id === actingAs;
  // Missions tracées sur la carte (pointillés entre les deux villes) : celles proposées, ou celle survolée.
  const traced: { m: number; n: number; on: boolean }[] = choosing
    ? v.offer!.map((m, i) => ({ m, n: i + 1, on: hover === null ? keep.includes(m) : hover === m }))
    : hover !== null
      ? [{ m: hover, n: 0, on: true }]
      : [];
  if (hover !== null) {
    const md = map.missions[hover];
    if (md) (targets.add(md.a), targets.add(md.b));
  } else if (choosing) {
    for (const m of keep) (targets.add(map.missions[m]!.a), targets.add(map.missions[m]!.b));
  } else for (const { m, done } of missionList) if (!done) (targets.add(map.missions[m]!.a), targets.add(map.missions[m]!.b));

  const cur = v.players[v.turn];
  const status =
    v.phase === 'over'
      ? 'Partie terminée'
      : v.phase === 'pick'
        ? v.offer
          ? `Choisis tes missions (garde-en au moins ${v.minKeep})`
          : `En attente : ${v.players.filter((_, i) => v.choosing[i]).map((p) => p.name).join(', ')} choisi${v.choosing.filter(Boolean).length > 1 ? 'ssent' : 't'} ses missions`
        : myTurn
          ? v.tunnel
            ? 'Supplément à payer ?'
            : v.offer
              ? 'Trie tes nouvelles missions'
              : v.drew
                ? 'Prends une seconde carte'
                : 'À toi : pioche, pose une voie ou prends des missions'
          : `Au tour de ${cur?.name ?? '?'}`;

  return (
    <div className={`rl ${v.map}`}>
      <style href="arcade-rails-v1" precedence="default">
        {RAILS_CSS}
      </style>
      <div className="rl-top">
        <span className="rl-brand">Grandes Lignes</span>
        {v.players.map((p, i) => (
          <span key={p.id} className={`rl-p ${v.phase === 'play' && v.turn === i ? 'on' : ''}`}>
            <span className="dot" style={{ background: PLAYER_HEX[i] }} />
            <b>{p.name}</b>
            <span>{p.score} pts</span>
            <WagonGauge left={p.wagons} start={p.wagons + map.routes.reduce((x, r) => x + (v.owner[r.id] === i ? r.len : 0), 0)} color={PLAYER_HEX[i]!} />
            <small>
              <span title="Cartes en main">🂠 {p.cards}</span> · <span title="Missions">🎫 {p.missions}</span> · <span title="Gares restantes">🏠 {p.stations}</span>
            </small>
          </span>
        ))}
      </div>
      <div className="rl-main">
        <div className="rl-mapwrap">
          {last && (
            <div className={`rl-last ${myTurn ? 'me' : ''}`} role="status">
              🚨 {myTurn ? 'C’est ton dernier tour !' : 'Dernier tour !'}{' '}
              <span>
                {trigger ? `${v.players[trigger.p]?.name} n’a presque plus de wagons. ` : ''}Chacun joue une dernière fois — encore {v.lastTurns} tour{v.lastTurns! > 1 ? 's' : ''}.
              </span>
            </div>
          )}
          <div className="rl-zoom">
            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.4))} aria-label="Zoomer">
              +
            </button>
            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.4))} aria-label="Dézoomer">
              −
            </button>
          </div>
          <svg
            className="rl-map"
            viewBox={`0 0 ${map.w} ${map.h}`}
            style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? `calc((100dvh - 60px) * ${map.w / map.h})` : undefined, marginTop: -50 }}
            role="img"
            aria-label={`Carte ${map.name}`}
          >
            <g dangerouslySetInnerHTML={{ __html: art.bg }} />
            <g>
              {map.routes.map((r) => (
                <RouteShape key={r.id} r={r} v={v} map={map} me={me} can={canClaim(r)} fresh={fresh.has(r.id)} onPick={() => (sfx.click(), setClaim(r))} />
              ))}
            </g>
            <g style={{ pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: art.ov }} />
            <g>
              {Object.entries(v.stations).map(([c, o]) => {
                const pt = map.cities[c];
                return pt ? (
                  <g key={c} transform={`translate(${pt[0] + 11} ${pt[1] - 22})`} style={{ pointerEvents: 'none' }}>
                    <path d="M-9 1 L0 -8 L9 1 L9 10 L-9 10 Z" fill={PLAYER_HEX[o]} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                    <rect x="-2.5" y="3" width="5" height="7" fill="#fff" opacity=".85" />
                  </g>
                ) : null;
              })}
              {canStation &&
                Object.entries(map.cities)
                  .filter(([c]) => v.stations[c] === undefined)
                  .map(([c, [x, y]]) => (
                    <circle key={c} cx={x} cy={y} r={14} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => (sfx.click(), setGare(c))}>
                      <title>{`Construire une gare à ${c}`}</title>
                    </circle>
                  ))}
            </g>
            <g style={{ pointerEvents: 'none' }}>
              {traced.map(({ m, n, on }) => {
                const md = map.missions[m]!;
                const a = map.cities[md.a];
                const b = map.cities[md.b];
                if (!a || !b) return null;
                return (
                  <g key={m} opacity={on ? 1 : 0.45}>
                    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#1a1206" strokeWidth={on ? 7 : 5} strokeLinecap="round" opacity=".35" />
                    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#F2C94C" strokeWidth={on ? 4 : 3} strokeDasharray="10 7" strokeLinecap="round" />
                    {n > 0 &&
                      [a, b].map((p, k) => (
                        <g key={k} transform={`translate(${p[0] + 16} ${p[1] + 16})`}>
                          <circle r="10" fill="#F2C94C" stroke="#1a1206" strokeWidth="2" />
                          <text y="4.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1a1206" fontFamily="Inter,sans-serif">
                            {n}
                          </text>
                        </g>
                      ))}
                  </g>
                );
              })}
              {[...targets].map((c) => {
                const p = map.cities[c];
                if (!p) return null;
                if (hover === null) return <circle key={c} className="rl-target" cx={p[0]} cy={p[1]} r={20} fill="none" stroke="#F2C94C" strokeWidth={4} />;
                // Mission survolée : ses deux villes en pleine lumière, avec leur nom.
                const w = c.length * 7.6 + 22;
                return (
                  <g key={c}>
                    <circle cx={p[0]} cy={p[1]} r={30} fill="#F2C94C" opacity=".35" />
                    <circle className="rl-target" cx={p[0]} cy={p[1]} r={21} fill="none" stroke="#F2C94C" strokeWidth={6} />
                    <circle cx={p[0]} cy={p[1]} r={21} fill="none" stroke="#1a1206" strokeWidth={1.5} />
                    <g transform={`translate(${Math.min(Math.max(p[0], w / 2 + 4), map.w - w / 2 - 4)} ${p[1] < 60 ? p[1] + 44 : p[1] - 40})`}>
                      <rect x={-w / 2} y={-13} width={w} height={26} rx={13} fill="#1a1206" stroke="#F2C94C" strokeWidth={2} />
                      <text y={5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#F2C94C" fontFamily="Inter,sans-serif">
                        {c}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <aside className="rl-side">
          <div className={`rl-status ${myTurn || v.offer ? 'me' : ''}`}>
            {status}
            {last && (
              <div className="rl-hint">
                Dernier tour : encore {v.lastTurns} tour{v.lastTurns! > 1 ? 's' : ''} avant la fin.
              </div>
            )}
          </div>

          {v.phase === 'over' && v.final && <FinalTable v={v} map={map} />}

          <section>
            <div className="rl-h">
              <span>Cartes visibles</span>
              <span>pioche {v.deck}</span>
            </div>
            <div className="rl-cards">
              {v.market.map((c, i) => (
                <CardView
                  key={i}
                  c={c}
                  onClick={free ? () => send({ t: 'drawMarket', i }) : undefined}
                  off={free && c === 'L' && v.drew > 0}
                  title={c === 'L' ? 'Locomotive : compte pour tes deux cartes' : c ? CARD_NAME[c] : undefined}
                />
              ))}
              <button
                type="button"
                className={`rl-card back ${free && v.deck + v.discard > 0 ? 'btn' : ''}`}
                onClick={free && v.deck + v.discard > 0 ? () => send({ t: 'drawDeck' }) : undefined}
                disabled={!free || v.deck + v.discard === 0}
                title="Piocher une carte cachée"
              >
                ?
              </button>
            </div>
            {free && v.drew === 0 && (
              <div className="rl-row" style={{ marginTop: 8 }}>
                <button type="button" className="rl-btn ghost" disabled={v.missionDeck === 0} onClick={() => send({ t: 'drawMissions' })}>
                  🎫 Piocher des missions ({v.missionDeck})
                </button>
              </div>
            )}
            {free && <PassButton v={v} me={me!} map={map} send={send} />}
          </section>

          {hand && (
            <section>
              <div className="rl-h">
                <span>Ma main</span>
                <span>{CARDS.reduce((x, c) => x + hand[c], 0)} cartes</span>
              </div>
              <div className="rl-cards">{CARDS.filter((c) => hand[c] > 0).map((c) => <CardView key={c} c={c} n={hand[c]} />)}</div>
              {free && v.drew === 0 && (
                <div className="rl-hint" style={{ marginTop: 6 }}>
                  Touche une voie de la carte pour la poser
                  {stationsLeft > 0
                    ? `, ou une ville pour y construire une gare (${stationCost} carte${stationCost > 1 ? 's' : ''} d’une même couleur ; il t’en reste ${stationsLeft}).`
                    : '.'}
                </div>
              )}
            </section>
          )}

          {v.missions && (
            <section>
              <div className="rl-h">
                <span>Mes missions</span>
                <span>
                  {v.missions.filter((m) => m.done).length}/{v.missions.length}
                </span>
              </div>
              <ul className="rl-mis">
                {v.missions.map(({ m, done }) => {
                  const md = map.missions[m]!;
                  return (
                    <li
                      key={m}
                      className={`${done ? 'done' : ''} ${md.long ? 'long' : ''} ${hover === m ? 'sel' : ''}`}
                      onMouseEnter={() => setHover(m)}
                      onMouseLeave={() => setHover(null)}
                      onClick={() => setHover((h) => (h === m ? null : m))}
                      title="Touche pour voir la mission sur la carte"
                    >
                      <span>
                        {done ? '✅ ' : ''}
                        {md.a} → {md.b}
                        {md.label ? <small className="rl-mlabel">{md.label}</small> : null}
                      </span>
                      <span className="rl-pts">{md.pts}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section>
            <div className="rl-h">
              <span>Journal</span>
            </div>
            <div className="rl-log">
              {v.log
                .slice()
                .reverse()
                .slice(0, 30)
                .map((l, i) => (
                  <div key={i}>
                    <b style={{ color: PLAYER_HEX[l.p] }}>{v.players[l.p]?.name}</b> {l.t}
                  </div>
                ))}
            </div>
          </section>
        </aside>
      </div>

      {choosing && offerMin && (
        <button type="button" className="rl-offer-pill" onClick={() => setOfferMin(false)}>
          🎫 Choisir mes missions ({keep.length}/{v.offer!.length}) ▴
        </button>
      )}
      {choosing && !offerMin && (
        <div className="rl-offer">
          <div>
            <div className="rl-offer-head">
              <h3>Missions</h3>
              <button type="button" className="rl-btn ghost" onClick={() => (setHover(null), setOfferMin(true))} title="Réduire pour voir la carte">
                Voir la carte ▾
              </button>
            </div>
            <p>
              Garde-en au moins {v.minKeep}. Réussie : +points, ratée : −points. Les numéros jaunes les situent sur la carte.
            </p>
            <ul className="rl-mis">
              {v.offer!.map((m) => {
                const md = map.missions[m]!;
                const on = keep.includes(m);
                return (
                  <li
                    key={m}
                    className={`pick ${on ? 'sel' : ''} ${md.long ? 'long' : ''}`}
                    onClick={() => setKeep((k) => (on ? k.filter((x) => x !== m) : [...k, m]))}
                    onMouseEnter={() => setHover(m)}
                    onMouseLeave={() => setHover(null)}
                  >
                    <span>
                      <b className="rl-num">{v.offer!.indexOf(m) + 1}</b> {on ? '☑' : '☐'} {md.a} → {md.b}
                      {md.long ? <small style={{ color: 'var(--muted)' }}> · grande ligne</small> : null}
                      {md.label ? <small className="rl-mlabel">{md.label}</small> : null}
                    </span>
                    <span className="rl-pts">{md.pts}</span>
                  </li>
                );
              })}
            </ul>
            <div className="rl-row" style={{ marginTop: 12 }}>
              <button type="button" className="rl-btn" disabled={keep.length < v.minKeep} onClick={() => send({ t: 'keep', keep })}>
                Garder {keep.length} mission{keep.length > 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      {claim && hand && (
        <div className="rl-modal" onClick={() => setClaim(null)}>
          <div className="rl-dlg" onClick={(e) => e.stopPropagation()}>
            <h3>
              {claim.a} – {claim.b}
            </h3>
            <p>
              {claim.len} wagon{claim.len > 1 ? 's' : ''} · {ROUTE_POINTS[claim.len]} pts
              {claim.kind === 't' && ' · tunnel : 3 cartes seront retournées, chaque carte de ta couleur ou locomotive coûte une carte de plus.'}
              {claim.kind === 'f' && ` · ferry : ${claim.locos} locomotive${claim.locos > 1 ? 's' : ''} obligatoire${claim.locos > 1 ? 's' : ''}.`}
              {claim.kind === 'h' &&
                ` · coup de houle : ${claim.locos} locomotive${claim.locos > 1 ? 's' : ''} obligatoire${claim.locos > 1 ? 's' : ''}, puis 3 cartes retournées : chaque carte bleue ou locomotive coûte une carte de plus.`}
            </p>
            {payOptions(claim, hand).map((o, i) => (
              <button
                key={i}
                type="button"
                className="rl-pay"
                onClick={() => {
                  send({ t: 'claim', route: claim.id, color: o.color, locos: o.locos });
                  setClaim(null);
                }}
              >
                {o.color !== 'L' && Array.from({ length: claim.len - o.locos }, (_, k) => <Chip key={`c${k}`} c={o.color} />)}
                {Array.from({ length: o.locos }, (_, k) => (
                  <Chip key={`l${k}`} c="L" />
                ))}
                <span style={{ marginLeft: 'auto' }}>
                  {o.color === 'L' ? 'tout en locomotives' : `${claim.len - o.locos} ${CARD_NAME[o.color]}${o.locos ? ` + ${o.locos} loco` : ''}`}
                </span>
              </button>
            ))}
            <button type="button" className="rl-btn ghost" onClick={() => setClaim(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}

      {gare && hand && canStation && (
        <div className="rl-modal" onClick={() => setGare(null)}>
          <div className="rl-dlg" onClick={(e) => e.stopPropagation()}>
            <h3>Gare à {gare}</h3>
            <p>
              Gare n°{STATIONS - stationsLeft + 1} : {stationCost} carte{stationCost > 1 ? 's' : ''} d’une même couleur. En fin de partie, elle te laisse emprunter une voie adverse qui part de {gare}{' '}
              pour tes missions. Une gare gardée vaut {STATION_POINTS} points.
            </p>
            {stationPay(stationCost, hand).map((o, i) => (
              <button
                key={i}
                type="button"
                className="rl-pay"
                onClick={() => {
                  send({ t: 'station', city: gare, color: o.color, locos: o.locos });
                  setGare(null);
                }}
              >
                {o.color !== 'L' && Array.from({ length: stationCost - o.locos }, (_, k) => <Chip key={`c${k}`} c={o.color} />)}
                {Array.from({ length: o.locos }, (_, k) => (
                  <Chip key={`l${k}`} c="L" />
                ))}
                <span style={{ marginLeft: 'auto' }}>{o.color === 'L' ? 'locomotives' : `${stationCost - o.locos} ${CARD_NAME[o.color]}${o.locos ? ` + ${o.locos} loco` : ''}`}</span>
              </button>
            ))}
            <button type="button" className="rl-btn ghost" onClick={() => setGare(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}

      {lastPop && (
        <div className="rl-lastpop" role="alert" onClick={() => setLastPop(false)}>
          <div>
            <b>Dernier tour !</b>
            <span>
              {trigger ? `${v.players[trigger.p]?.name} n’a plus que ${v.players[trigger.p]?.wagons} wagon${(v.players[trigger.p]?.wagons ?? 0) > 1 ? 's' : ''}.` : ''} Chaque joueur, lui compris,
              joue encore un tour, puis on compte les points.
            </span>
          </div>
        </div>
      )}

      {v.tunnel && myTurn && hand && <TunnelDialog v={v} map={map} send={send} />}
    </div>
  );
}

function PassButton({ v, me, map, send }: { v: RailsView; me: number; map: MapData; send: (m: RailsMove) => void }) {
  const hand = v.hand;
  if (!hand) return null;
  const canDraw = v.deck + v.discard > 0 || v.market.some((c) => c && (c !== 'L' || v.drew === 0));
  const canClaim = v.drew === 0 && map.routes.some((r) => routeOpen(v, r, me) && v.players[me]!.wagons >= r.len && payOptions(r, hand).length > 0);
  const left = v.players[me]!.stations;
  const canStation = v.drew === 0 && left > 0 && stationPay(STATIONS - left + 1, hand).length > 0 && Object.keys(map.cities).some((c) => v.stations[c] === undefined);
  const stuck = v.drew > 0 ? !canDraw : !canDraw && !canClaim && !canStation && v.missionDeck === 0;
  if (!stuck) return null;
  return (
    <div className="rl-row" style={{ marginTop: 8 }}>
      <button type="button" className="rl-btn ghost" onClick={() => send({ t: 'pass' })}>
        Passer (aucune action possible)
      </button>
    </div>
  );
}

function TunnelDialog({ v, map, send }: { v: RailsView; map: MapData; send: (m: RailsMove) => void }) {
  const t = v.tunnel!;
  const hand = v.hand!;
  const r = map.routes[t.route]!;
  const opts: number[] = [];
  for (let l = 0; l <= t.extra; l++) {
    if (t.color === 'L' ? l === t.extra && hand.L >= l : hand.L >= l && hand[t.color] >= t.extra - l) opts.push(l);
  }
  return (
    <div className="rl-modal">
      <div className="rl-dlg">
        <h3>{r.kind === 't' ? 'Tunnel' : 'Coup de houle'}</h3>
        <p>
          {r.a} – {r.b} : cartes retournées
        </p>
        <div className="rl-row" style={{ marginBottom: 10 }}>
          {t.revealed.map((c, i) => (
            <CardView key={i} c={c} />
          ))}
        </div>
        <p>
          Il faut payer <b style={{ color: 'var(--ink)' }}>{t.extra}</b> carte{t.extra > 1 ? 's' : ''} de plus ({t.color === 'L' ? 'locomotives' : `${CARD_NAME[t.color]} ou locomotives`}).
        </p>
        {opts.map((l) => (
          <button key={l} type="button" className="rl-pay" onClick={() => send({ t: 'tunnel', accept: true, locos: l })}>
            {t.color !== 'L' && Array.from({ length: t.extra - l }, (_, k) => <Chip key={`c${k}`} c={t.color} />)}
            {Array.from({ length: l }, (_, k) => (
              <Chip key={`l${k}`} c="L" />
            ))}
            <span style={{ marginLeft: 'auto' }}>Payer</span>
          </button>
        ))}
        {!opts.length && <p>Tu n’as pas les cartes nécessaires.</p>}
        <button type="button" className="rl-btn ghost" onClick={() => send({ t: 'tunnel', accept: false, locos: 0 })}>
          {r.kind === 't' ? 'Renoncer (le tunnel reste fermé)' : 'Renoncer (le bateau reste à quai)'}
        </button>
      </div>
    </div>
  );
}

function FinalTable({ v, map }: { v: RailsView; map: MapData }) {
  const f = v.final!;
  const best = Math.max(...f.map((x) => x.total));
  return (
    <section>
      <div className="rl-h">
        <span>Décompte</span>
      </div>
      <table className="rl-final">
        <thead>
          <tr>
            <th>Joueur</th>
            <th>Voies</th>
            <th>Missions</th>
            <th>Ligne</th>
            <th>Gares</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {f.map((x, i) => (
            <tr key={i} className={x.total === best ? 'win' : ''}>
              <td>
                <span style={{ color: PLAYER_HEX[i] }}>●</span> {v.players[i]!.name}
              </td>
              <td>{x.routes}</td>
              <td>
                +{x.missionsDone.reduce((a, b) => a + b.pts, 0)} / −{x.missionsFailed.reduce((a, b) => a + b.pts, 0)}
              </td>
              <td>{x.bonus ? `+${x.bonus} (${x.longest})` : x.longest}</td>
              <td title={x.borrowed.length ? `Voies empruntées : ${x.borrowed.map((r) => `${map.routes[r]!.a}–${map.routes[r]!.b}`).join(', ')}` : undefined}>
                +{x.stations}
                {x.borrowed.length ? ` · ${x.borrowed.length} empr.` : ''}
              </td>
              <td>{x.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {v.allMissions && (
        <div style={{ marginTop: 8 }}>
          {v.allMissions.map((ms, i) => (
            <div key={i} className="rl-hint" style={{ marginBottom: 4 }}>
              <b style={{ color: PLAYER_HEX[i] }}>{v.players[i]!.name}</b> :{' '}
              {ms.map(({ m, done }) => `${done ? '✅' : '❌'} ${map.missions[m]!.a}–${map.missions[m]!.b} (${map.missions[m]!.pts})`).join(' · ')}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
