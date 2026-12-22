'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { BoardProps } from '@arcade/game-sdk';
import { CHESS_CSS } from '@arcade/chess/theme';
import { FILLED, HOLLOW, LETTER, pieceUrl, useBoardTheme, usePieceStyle, type BoardTheme, type PieceStyle } from '@arcade/chess/pieces';
import { Appearance, PlayerBar, material, useChessSounds } from '@arcade/chess/bars';
import { sfx } from '@arcade/tabletop';
import { GEO, SEATS, type P } from '../geometry';
import { GLYPH, PNAME, SIDE_NAME, cellName, type PieceType, type Y3Legal, type Y3Move, type Y3View } from '../shared';

export { skin } from '@arcade/chess/skin';

type Props = BoardProps<Y3View, Y3Move>;
const glyph = (t: PieceType) => GLYPH[t] + '︎';
const THEME_KEY = 'arcade-chess-theme';

/** Couleurs des trois armées (remplissage, contour). */
const ARMY: [string, string][] = [
  ['#fbfaf6', '#1e2533'],
  ['#d9483b', '#3a0d08'],
  ['#161a23', '#b9c3d1'],
];

/** CSS propre au plateau hexagonal (le reste vient des Échecs Sournois). */
const Y_CSS = `
.ch-play.y3{--ch-size:min(calc((100dvh - 9.4rem)*1.14),960px)}
.y3-top{display:grid;grid-template-columns:1fr 1fr;gap:8px}
@media (max-width:560px){.y3-top .ch-bar{flex-wrap:wrap;gap:4px 8px;padding:5px}.y3-top .ch-who{flex-basis:calc(100% - 56px)}}
.y3-man{pointer-events:none;transition:transform .22s cubic-bezier(.3,.7,.3,1)}
.y3-board{width:100%;aspect-ratio:20.3/17.7;display:block;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.y3-cell{cursor:pointer;stroke:rgba(0,0,0,.25);stroke-width:.02}
.y3-cell.lt{fill:var(--sq-l)}.y3-cell.dk{fill:var(--sq-d)}
.y3-hl{pointer-events:none}
.y3-pc{pointer-events:none;font-family:'Noto Sans Symbols 2','Segoe UI Symbol','DejaVu Sans',serif;paint-order:stroke fill}
`;

export default function Chess3Board(props: Props) {
  const [dark, setDark] = useState(true);
  const [boardTheme, setBoardTheme] = useBoardTheme();
  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === 'light') setDark(false);
    } catch {}
  }, []);
  const toggle = () =>
    setDark((d) => {
      try {
        localStorage.setItem(THEME_KEY, d ? 'light' : 'dark');
      } catch {}
      return !d;
    });
  return (
    <div className={dark ? 'ch dark' : 'ch'} data-board={boardTheme}>
      <style href="arcade-chess-v2" precedence="default">
        {CHESS_CSS}
      </style>
      <style href="arcade-chess3-v2" precedence="default">
        {Y_CSS}
      </style>
      <Game {...props} dark={dark} toggleTheme={toggle} boardTheme={boardTheme} setBoardTheme={setBoardTheme} />
    </div>
  );
}

function Game({ view, actingAs, mode, sendMove, dark, toggleTheme, boardTheme, setBoardTheme }: Props & { dark: boolean; toggleTheme: () => void; boardTheme: BoardTheme; setBoardTheme: (b: BoardTheme) => void }) {
  const [pieceStyle, setPieceStyle] = usePieceStyle();
  const actor = view.players.findIndex((p) => p.id === actingAs);
  const myTurn = actor >= 0 && actor === view.turn && !view.over;
  const legal: Y3Legal[] = myTurn && view.legal ? view.legal : [];
  const [sel, setSel] = useState<number | null>(null);
  const [promo, setPromo] = useState<Y3Legal | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState('');
  // Le plateau tourne pour mettre mon camp en bas (sur l'écran partagé : le joueur au trait).
  const seat: P = (view.me ?? (actor >= 0 ? actor : 0)) as P;
  const plies = view.history.length;
  useChessSounds({
    plies,
    last: view.history[plies - 1],
    over: !!view.over,
    outcome: view.me !== null && view.over && view.over.winner !== null ? (view.over.winner === view.me ? 'win' : 'lose') : null,
  });
  useEffect(() => {
    setSel(null);
    setPromo(null);
    setMsg('');
  }, [plies]);

  const angle = (-seat * 2 * Math.PI) / 3;
  const rot = useMemo(() => {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    return ([x, y]: [number, number]): [number, number] => [x * c - y * s, x * s + y * c];
  }, [angle]);

  function click(id: number) {
    const p = view.board[id];
    if (!myTurn) return;
    if (sel !== null) {
      const m = legal.find((x) => x.from === sel && x.to === id);
      if (m) {
        if (m.needPromo) return setPromo(m);
        return sendMove({ t: 'move', from: m.from, to: m.to });
      }
    }
    if (p && p.owner === view.turn && sel !== id) {
      setSel(id);
      sfx.click(0, 0.1);
      setMsg(legal.some((m) => m.from === id) ? '' : 'Cette pièce n’a aucun coup possible.');
    } else setSel(null);
  }

  const targets = sel !== null ? legal.filter((m) => m.from === sel) : [];
  const checkKings = SEATS.filter((x) => view.check[x]).map((x) => view.board.findIndex((p) => p && p.owner === x && p.type === 'k'));
  const lm = view.lastMove;
  // Avance matérielle sur le meilleur des autres camps encore en jeu.
  const worth = SEATS.map((p) => (view.alive[p] ? material(view.board.filter((x) => x !== null && x.owner === p).map((x) => x!)) : 0));
  const bar = (p: P) => (
    <PlayerBar
      players={[view.players[p]!]}
      side={SIDE_NAME[p]}
      color={ARMY[p]![0]}
      active={!view.over && view.turn === p}
      me={view.me !== null && mode === 'online' ? actingAs : null}
      check={view.check[p]! && !view.over}
      winner={view.over?.winner === p}
      out={!view.alive[p]}
      captured={view.taken[p]!.map((x) => ({ t: x.t, c: x.owner === 2 ? 'b' : 'w', red: x.owner === 1 }))}
      lead={worth[p]! - Math.max(...SEATS.filter((x) => x !== p).map((x) => worth[x]!))}
      clock={view.clock}
      seat={p}
      running={!!view.clock && view.clock.turnStart !== null && !view.over && view.turn === p}
    />
  );

  return (
    <div className="ch-wrap">
      <div className="ch-play y3">
        <div className="ch-main">
        <div className="y3-top">
          {bar(((seat + 1) % 3) as P)}
          {bar(((seat + 2) % 3) as P)}
        </div>
        <div className="ch-boardwrap">
          <svg className="y3-board" viewBox="-10.15 -8.85 20.3 17.7" role="grid" aria-label="Plateau hexagonal">
            <defs>
              <filter id="y3-red" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0.92 0 0 0 0.04  0 0.2 0 0 0  0 0 0.17 0 0  0 0 0 1 0" />
              </filter>
              <filter id="y3-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="0.12" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {GEO.cells.map((c) => {
              const pts = c.pts.map(rot);
              const piece = view.board[c.id];
              return (
                <polygon
                  key={c.id}
                  className={`y3-cell ${c.dark ? 'dk' : 'lt'}`}
                  points={pts.map((p) => p.join(',')).join(' ')}
                  onClick={() => click(c.id)}
                  role="button"
                  aria-label={`${cellName(c.id)}${piece ? `, ${PNAME[piece.type]} ${SIDE_NAME[piece.owner].toLowerCase()}` : ''}`}
                />
              );
            })}
            {GEO.cells.map((c) => {
              const pts = c.pts.map(rot).map((p) => p.join(',')).join(' ');
              const fill =
                sel === c.id ? 'var(--sel)' : checkKings.includes(c.id) ? 'var(--danger)' : lm && (lm.from === c.id || lm.to === c.id) ? 'var(--last)' : null;
              return fill ? <polygon key={`h${c.id}`} className="y3-hl" points={pts} fill={fill} opacity={checkKings.includes(c.id) ? 0.6 : 1} /> : null;
            })}
            {targets.map((m) => {
              const [x, y] = rot(GEO.cells[m.to]!.center);
              return m.capture ? (
                <circle key={`t${m.to}`} className="y3-hl" cx={x} cy={y} r={0.62} fill="none" stroke="var(--dot)" strokeWidth={0.12} />
              ) : (
                <circle key={`t${m.to}`} className="y3-hl" cx={x} cy={y} r={0.2} fill="var(--dot)" />
              );
            })}
            {/* Triées par identifiant : l'ordre ne change jamais, donc les pièces glissent d'une case à l'autre. */}
            <g key={seat}>
              {GEO.cells
                .flatMap((c) => (view.board[c.id] ? [{ p: view.board[c.id]!, at: rot(c.center) }] : []))
                .sort((a, b) => a.p.id - b.p.id)
                .map(({ p, at: [x, y] }) => (
                  <g key={p.id} className="y3-man" style={{ transform: `translate(${x}px, ${y}px)` }}>
                    <SvgPiece x={0} y={0} t={p.type} owner={p.owner} style={pieceStyle} />
                  </g>
                ))}
            </g>
          </svg>
        </div>
        {bar(seat)}
        </div>
        <aside className="ch-side">
          <div className="ch-head">
            <div className="ch-title">
              Échecs <b>en Y</b>
            </div>
            <Appearance board={boardTheme} setBoard={setBoardTheme} pieces={pieceStyle} setPieces={setPieceStyle} dark={dark} toggleTheme={toggleTheme} />
            <div className="ch-chips">
              <span className="ch-chip">3 joueurs</span>
              {view.clock && <span className="ch-chip">{view.clock.label}</span>}
            </div>
          </div>
          <div className="ch-panel">
            <div className="ch-turn">
              {view.over ? (
                view.over.winner !== null ? `Victoire des ${SIDE_NAME[view.over.winner]}` : 'Partie nulle'
              ) : (
                <>
                  <span className="ch-sw" style={{ background: ARMY[view.turn]![0] }} />
                  {myTurn && view.me !== null ? 'À toi de jouer' : `Au tour des ${SIDE_NAME[view.turn]}`}
                  {view.check[view.turn] && <span className="ch-badge">Échec</span>}
                </>
              )}
            </div>
            {view.over && <p className="ch-note warn">{view.over.reason}</p>}
            {view.me !== null && !view.over && <p className="ch-sub">Tu as les {SIDE_NAME[view.me]}.</p>}
            {msg && <p className="ch-note">{msg}</p>}
          </div>
          <div className="ch-panel">
            <h3>Coups</h3>
            <History view={view} />
          </div>
          {!view.over && actor >= 0 && view.alive[actor] && (
            <div className="ch-row">
              {confirm ? (
                <button className="ch-btn danger" onClick={() => (sendMove({ t: 'resign' }), setConfirm(false))}>Confirmer l’abandon</button>
              ) : (
                <button className="ch-btn danger" onClick={() => setConfirm(true)}>Abandonner</button>
              )}
            </div>
          )}
        </aside>
      </div>
      {promo && (
        <div className="ch-promo" role="dialog" aria-label="Promotion">
          <div>
            <strong style={{ fontSize: 22 }}>Promotion</strong>
            <div className="opts">
              {(['q', 'r', 'b', 'n'] as const).map((t) => (
                <button
                  key={t}
                  aria-label={PNAME[t]}
                  onClick={() => {
                    sendMove({ t: 'move', from: promo.from, to: promo.to, promo: t });
                    setPromo(null);
                  }}
                >
                  <span style={{ color: ARMY[view.turn]![0], WebkitTextStroke: `1px ${ARMY[view.turn]![1]}`, paintOrder: 'stroke fill', fontSize: 44 }}>{glyph(t)}</span>
                </button>
              ))}
            </div>
            <button className="ch-btn" onClick={() => setPromo(null)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}

const NEON = ['#5fe8ff', '#ffb13b', '#ff5fa8'];
/** Une pièce sur le plateau en Y, dans le style choisi. */
function SvgPiece({ x, y, t, owner, style }: { x: number; y: number; t: PieceType; owner: P; style: PieceStyle }) {
  const [fill, stroke] = ARMY[owner]!;
  const common = { className: 'y3-pc', x, y: y - 0.05, textAnchor: 'middle' as const, dominantBaseline: 'central' as const };
  if (style === 'standard') {
    const href = pieceUrl(t, owner === 2 ? 'b' : 'w');
    return <image className="y3-hl" href={href} x={x - 0.62} y={y - 0.62} width={1.24} height={1.24} filter={owner === 1 ? 'url(#y3-red)' : undefined} />;
  }
  if (style === 'tokens')
    return (
      <g className="y3-hl">
        <circle cx={x} cy={y} r={0.5} fill={fill} stroke={stroke} strokeWidth={0.07} />
        <text {...common} fontSize={0.55} fontWeight={800} fill={stroke} style={{ fontFamily: "'Bricolage Grotesque', system-ui, sans-serif" }}>
          {LETTER[t]}
        </text>
      </g>
    );
  if (style === 'neon')
    return (
      <text {...common} fontSize={1.15} fill="none" stroke={NEON[owner]} strokeWidth={0.06} filter="url(#y3-glow)">
        {FILLED[t] + '\uFE0E'}
      </text>
    );
  if (style === 'diagram')
    return (
      <text {...common} fontSize={1.15} fill={owner === 0 ? '#1e2533' : fill} stroke="none">
        {(owner === 0 ? HOLLOW[t] : FILLED[t]) + '\uFE0E'}
      </text>
    );
  return (
    <text {...common} fontSize={1.15} fill={fill} stroke={stroke} strokeWidth={0.05}>
      {glyph(t)}
    </text>
  );
}

function History({ view }: { view: Y3View }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [view.history.length]);
  if (!view.history.length) return <p className="ch-sub" style={{ margin: 0 }}>Aucun coup joué.</p>;
  return (
    <div className="ch-hist" ref={ref} style={{ gridTemplateColumns: 'auto 1fr' }}>
      {view.history.map((h, i) => [
        <span key={`n${i}`} className="n" style={{ color: ARMY[h.p]![0] === '#161a23' ? 'var(--ch-muted)' : ARMY[h.p]![0] }}>
          {SIDE_NAME[h.p]}
        </span>,
        <span key={`e${i}`} className={`e${i === view.history.length - 1 ? ' now' : ''}`}>{h.t}</span>,
      ])}
    </div>
  );
}
