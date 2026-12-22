'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { BoardProps } from '@arcade/game-sdk';
import { CHESS_CSS } from '@arcade/chess/theme';
import { FILLED, HOLLOW, LETTER, pieceUrl, useBoardTheme, usePieceStyle, type BoardTheme, type PieceStyle } from '@arcade/chess/pieces';
import { Appearance, PlayerBar, material, playMoveSound, useChessSounds } from '@arcade/chess/bars';
import { sfx } from '@arcade/tabletop';
import { premoveTargets } from '../attacks';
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
.y3-man.held{transition:none}
.y3-cell.mine{touch-action:none;cursor:grab}.y3-board.dragging .y3-cell{cursor:grabbing}
.y3-dot{width:14px;height:14px;border-radius:50%;flex:none;margin-top:3px;border:1.5px solid var(--ch-muted)}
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
  const [reveal, setReveal] = useState(mode === 'online');
  const [premove, setPremove] = useState<{ from: number; to: number } | null>(null);
  const [arrows, setArrows] = useState<{ f: number; t: number }[]>([]);
  const [circles, setCircles] = useState<number[]>([]);
  const [replay, setReplay] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const premoveOn = mode === 'online' && view.me !== null && view.alive[view.me]! && !view.over && view.turn !== view.me && !view.ask;
  const frames = view.frames;
  const shown = frames && replay !== null ? frames[replay]! : view;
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
    setArrows([]);
    setCircles([]);
    setReplay(null);
  }, [plies]);
  // Prémove : joué dès que c'est à moi, s'il est toujours possible.
  useEffect(() => {
    if (!premove || !myTurn || !view.legal) return;
    const m = view.legal.find((x) => x.from === premove.from && x.to === premove.to);
    setPremove(null);
    if (m) sendMove({ t: 'move', from: m.from, to: m.to, ...(m.needPromo ? { promo: 'q' as const } : {}) });
  }, [premove, myTurn, view.legal, sendMove]);
  const goTo = (i: number) => {
    if (!frames) return;
    const n = Math.max(0, Math.min(frames.length - 1, i));
    setReplay(n);
    const h = view.history[n - 1];
    if (h) playMoveSound(h.t);
  };
  useEffect(() => {
    if (!frames) return;
    const key = (e: KeyboardEvent) => {
      const at = replay ?? frames.length - 1;
      if (e.key === 'ArrowLeft' && at > 0) goTo(at - 1);
      if (e.key === 'ArrowRight' && at < frames.length - 1) goTo(at + 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const angle = (-seat * 2 * Math.PI) / 3;
  const rot = useMemo(() => {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    return ([x, y]: [number, number]): [number, number] => [x * c - y * s, x * s + y * c];
  }, [angle]);

  /** Case touchée, ou pièce lâchée dessus (`sel` = case de départ). */
  function act(sel: number | null, id: number) {
    const p = view.board[id];
    if (premoveOn) {
      if (sel !== null && premoveTargets(view.board, sel).includes(id)) {
        setPremove({ from: sel, to: id });
        setSel(null);
      } else {
        setPremove(null);
        setSel(p && p.owner === view.me && sel !== id ? id : null);
      }
      return;
    }
    if (!myTurn || view.ask) return;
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

  // ───── Souris et doigt : glisser une pièce, ou flèches au clic droit ─────
  const cellAt = (e: { clientX: number; clientY: number }): number | null => {
    const id = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x instanceof SVGElement && x.dataset.cell !== undefined);
    return id ? Number((id as SVGElement).dataset.cell) : null;
  };
  const pointAt = (e: { clientX: number; clientY: number }): [number, number] => {
    const m = svg.current?.getScreenCTM()?.inverse();
    if (!m) return [0, 0];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [p.x, p.y];
  };
  const canGrab = (id: number) => {
    const p = view.board[id];
    return !!p && !view.over && (premoveOn ? p.owner === view.me : myTurn && !view.ask && p.owner === view.turn);
  };
  const [drag, setDrag] = useState<{ from: number; at: [number, number]; over: number | null } | null>(null);
  const grab = useRef<{ from: number; x: number; y: number; moved: boolean } | null>(null);
  const rightFrom = useRef<number | null>(null);
  /** Le navigateur envoie un clic après le relâchement : on l'ignore. */
  const swallow = useRef(false);
  const onDown = (e: RPointerEvent) => {
    const id = cellAt(e);
    if (e.button === 2) {
      rightFrom.current = id;
      setPremove(null);
      if (premoveOn) setSel(null);
    } else if (e.button === 0) {
      grab.current = id !== null && canGrab(id) ? { from: id, x: e.clientX, y: e.clientY, moved: false } : null;
      setArrows([]);
      setCircles([]);
    }
  };
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const g = grab.current;
      if (!g) return;
      if (!g.moved) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
        g.moved = true;
        setSel(g.from);
        setMsg('');
      }
      setDrag({ from: g.from, at: pointAt(e), over: cellAt(e) });
    };
    const end = (e: PointerEvent) => {
      if (e.button === 2) {
        const f = rightFrom.current,
          t = cellAt(e);
        rightFrom.current = null;
        if (f === null || t === null) return;
        if (f === t) setCircles((cs) => (cs.includes(f) ? cs.filter((x) => x !== f) : [...cs, f]));
        else setArrows((as) => (as.some((a) => a.f === f && a.t === t) ? as.filter((a) => a.f !== f || a.t !== t) : [...as, { f, t }]));
        return;
      }
      const g = grab.current;
      grab.current = null;
      setDrag(null);
      if (!g?.moved || e.type === 'pointercancel') return;
      swallow.current = true;
      setTimeout(() => (swallow.current = false), 0);
      const to = cellAt(e);
      if (to !== null && to !== g.from) act(g.from, to);
      else setSel(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  });

  const targets =
    sel === null ? [] : premoveOn ? premoveTargets(view.board, sel).map((to) => ({ to, capture: false })) : legal.filter((m) => m.from === sel);
  const checkKings = replay !== null ? [] : SEATS.filter((x) => view.check[x]).map((x) => view.board.findIndex((p) => p && p.owner === x && p.type === 'k'));
  const lm = shown.lastMove;
  // Avance matérielle sur le meilleur des autres camps encore en jeu.
  const worth = SEATS.map((p) => (shown.alive[p] ? material(shown.board.filter((x) => x !== null && x.owner === p).map((x) => x!)) : 0));
  const bar = (p: P) => (
    <PlayerBar
      players={[view.players[p]!]}
      side={SIDE_NAME[p]}
      color={ARMY[p]![0]}
      active={!view.over && view.turn === p}
      me={view.me !== null && mode === 'online' ? actingAs : null}
      check={view.check[p]! && !view.over}
      winner={view.over?.winner === p}
      out={!shown.alive[p]}
      captured={shown.taken[p]!.map((x) => ({ t: x.t, c: x.owner === 2 ? 'b' : 'w', red: x.owner === 1 }))}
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
        <div className="ch-boardwrap" onContextMenu={(e) => e.preventDefault()} onPointerDown={onDown}>
          <svg ref={svg} className={`y3-board${drag ? ' dragging' : ''}`} viewBox="-10.15 -8.85 20.3 17.7" role="grid" aria-label="Plateau hexagonal">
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
              const piece = shown.board[c.id];
              return (
                <polygon
                  key={c.id}
                  data-cell={c.id}
                  className={`y3-cell ${c.dark ? 'dk' : 'lt'}${canGrab(c.id) ? ' mine' : ''}`}
                  points={pts.map((p) => p.join(',')).join(' ')}
                  onClick={() => !swallow.current && act(sel, c.id)}
                  role="button"
                  aria-label={`${cellName(c.id)}${piece ? `, ${PNAME[piece.type]} ${SIDE_NAME[piece.owner].toLowerCase()}` : ''}`}
                />
              );
            })}
            {GEO.cells.map((c) => {
              const pts = c.pts.map(rot).map((p) => p.join(',')).join(' ');
              const fill =
                premove && (premove.from === c.id || premove.to === c.id) ? 'var(--pre)' : drag?.over === c.id ? 'rgba(255,255,255,.45)' : sel === c.id ? 'var(--sel)' : checkKings.includes(c.id) ? 'var(--danger)' : lm && (lm.from === c.id || lm.to === c.id) ? 'var(--last)' : null;
              return fill ? <polygon key={`h${c.id}`} className="y3-hl" points={pts} fill={fill} opacity={checkKings.includes(c.id) ? 0.6 : 1} /> : null;
            })}
            {targets.map((m) => {
              const [x, y] = rot(GEO.cells[m.to]!.center);
              return m.capture ? (
                <circle key={`t${m.to}`} className="y3-hl" cx={x} cy={y} r={0.62} fill="none" stroke="var(--dot)" strokeWidth={0.12} />
              ) : (
                <circle key={`t${m.to}`} className="y3-hl" cx={x} cy={y} r={0.2} fill={premoveOn ? 'var(--pre-dot)' : 'var(--dot)'} />
              );
            })}
            {/* Triées par identifiant : l'ordre ne change jamais, donc les pièces glissent d'une case à l'autre. */}
            <g key={seat}>
              {GEO.cells
                .flatMap((c) => (shown.board[c.id] ? [{ p: shown.board[c.id]!, at: drag?.from === c.id ? drag.at : rot(c.center), held: drag?.from === c.id }] : []))
                .sort((a, b) => a.p.id - b.p.id)
                .map(({ p, at: [x, y], held }) => (
                  <g key={p.id} className={held ? 'y3-man held' : 'y3-man'} style={{ transform: `translate(${x}px, ${y}px)` }}>
                    <SvgPiece x={0} y={0} t={p.type} owner={p.owner} style={pieceStyle} />
                  </g>
                ))}
            </g>
            <defs>
              <marker id="y3-tip" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="2.7" markerHeight="2.7" orient="auto">
                <path d="M0 0L10 5L0 10z" fill="var(--arrow)" />
              </marker>
            </defs>
            {circles.map((id) => {
              const [x, y] = rot(GEO.cells[id]!.center);
              return <circle key={`o${id}`} className="y3-hl" cx={x} cy={y} r={0.68} fill="none" stroke="var(--arrow)" strokeWidth={0.12} />;
            })}
            {arrows.map(({ f, t }) => {
              const [x1, y1] = rot(GEO.cells[f]!.center),
                [x2, y2] = rot(GEO.cells[t]!.center);
              const k = 1 - 0.5 / Math.hypot(x2 - x1, y2 - y1);
              return <line key={`a${f}-${t}`} className="y3-hl" x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke="var(--arrow)" strokeWidth={0.28} markerEnd="url(#y3-tip)" />;
            })}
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
              {view.config.missions && <span className="ch-chip" style={{ ['--cc' as string]: 'var(--mission)' }}>Missions</span>}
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
            {premoveOn && (
              <p className="ch-sub">
                {premove
                  ? `Prémove prêt : ${cellName(premove.from)} → ${cellName(premove.to)}. Clic droit sur le plateau pour l’annuler.`
                  : 'Tu peux préparer un prémove : glisse une de tes pièces vers sa case d’arrivée.'}
              </p>
            )}
            {msg && <p className="ch-note">{msg}</p>}
          </div>

          {view.ask && !view.over && (
            <div className="ch-panel mission">
              <h3>
                Les {SIDE_NAME[view.ask.by]} {view.ask.kind === 'draw' ? 'proposent la nulle' : 'demandent à revenir au coup précédent'}
              </h3>
              {actor >= 0 && actor !== view.ask.by && !view.ask.yes.includes(actor as P) && view.alive[actor] ? (
                <div className="ch-row">
                  <button className="ch-btn primary" onClick={() => sendMove({ t: 'answer', ok: true })}>Accepter</button>
                  <button className="ch-btn" onClick={() => sendMove({ t: 'answer', ok: false })}>Refuser</button>
                </div>
              ) : (
                <p className="ch-sub" style={{ margin: 0 }}>
                  En attente : {SEATS.filter((p) => p !== view.ask!.by && view.alive[p] && !view.ask!.yes.includes(p)).map((p) => view.players[p]!.name).join(', ')}.
                </p>
              )}
            </div>
          )}

          {view.mine && !view.over && (
            <div className="ch-panel mission">
              <h3>Ta mission secrète</h3>
              {reveal ? (
                <>
                  <p style={{ margin: 0 }}>
                    {view.mine.text} {view.mine.progress && <span className="ch-prog">({view.mine.progress})</span>}
                  </p>
                  <button className="ch-btn" style={{ marginTop: 12 }} onClick={() => setReveal(false)}>Cacher</button>
                </>
              ) : (
                <button className="ch-btn" onClick={() => setReveal(true)}>Afficher ma mission</button>
              )}
            </div>
          )}
          {view.reveal && (
            <div className="ch-panel">
              <h3>Les missions</h3>
              <ul className="ch-list">
                {view.reveal.map((t, i) => (
                  <li key={i}>
                    <span className="y3-dot" style={{ background: ARMY[i]![0] }} />
                    <span>{view.players[i]!.name} : {t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {frames && (
            <div className="ch-panel">
              <h3>Revoir la partie</h3>
              <div className="ch-row" style={{ alignItems: 'center' }}>
                <button className="ch-btn" aria-label="Début" onClick={() => goTo(0)}>⏮</button>
                <button className="ch-btn" aria-label="Coup précédent" onClick={() => goTo((replay ?? frames.length - 1) - 1)}>◀</button>
                <button className="ch-btn" aria-label="Coup suivant" onClick={() => goTo((replay ?? frames.length - 1) + 1)}>▶</button>
                <button className="ch-btn" aria-label="Fin" onClick={() => setReplay(null)}>⏭</button>
                <span className="ch-prog">
                  {(replay ?? frames.length - 1) === 0 ? 'Position de départ' : `Coup ${replay ?? frames.length - 1} / ${frames.length - 1}`}
                </span>
              </div>
            </div>
          )}
          <div className="ch-panel">
            <h3>Coups</h3>
            <History view={view} at={replay ?? plies} goTo={frames ? goTo : null} />
          </div>
          {!view.over && actor >= 0 && view.alive[actor] && (
            <div className="ch-row">
              {confirm ? (
                <button className="ch-btn danger" onClick={() => (sendMove({ t: 'resign' }), setConfirm(false))}>Confirmer l’abandon</button>
              ) : (
                <button className="ch-btn danger" onClick={() => setConfirm(true)}>Abandonner</button>
              )}
              {!view.ask && (
                <>
                  <button className="ch-btn" disabled={!view.canUndo[actor]} onClick={() => sendMove({ t: 'ask', kind: 'undo' })}>Revenir au coup précédent</button>
                  <button className="ch-btn" onClick={() => sendMove({ t: 'ask', kind: 'draw' })}>Proposer la nulle</button>
                </>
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

function History({ view, at, goTo }: { view: Y3View; at: number; goTo: ((i: number) => void) | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // On fait défiler la liste elle-même, sans bouger la page.
    const box = ref.current;
    const cur = box?.querySelector<HTMLElement>('.now');
    if (box && cur) box.scrollTop = cur.offsetTop - box.clientHeight / 2;
  }, [at]);
  if (!view.history.length) return <p className="ch-sub" style={{ margin: 0 }}>Aucun coup joué.</p>;
  return (
    <div className="ch-hist" ref={ref} style={{ gridTemplateColumns: 'auto 1fr' }}>
      {view.history.map((h, i) => {
        const cls = `e${i + 1 === at ? ' now' : ''}`;
        return [
          <span key={`n${i}`} className="n" style={{ color: h.p === 1 ? 'var(--danger)' : h.p === 0 ? 'inherit' : 'var(--ch-muted)' }}>
            {SIDE_NAME[h.p]}
          </span>,
          goTo ? (
            <button key={`e${i}`} type="button" className={cls} onClick={() => goTo(i + 1)}>{h.t}</button>
          ) : (
            <span key={`e${i}`} className={cls}>{h.t}</span>
          ),
        ];
      })}
    </div>
  );
}
