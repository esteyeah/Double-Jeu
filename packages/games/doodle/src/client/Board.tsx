'use client';

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { COLORS, FAKE_MAX, SIZE, WIDTHS, type DoodleMove, type DoodleView, type Stroke } from '../shared';
import { DOODLE_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<DoodleView, DoodleMove>;

export default function DoodleBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [text, setText] = useState('');
  const [pick, setPick] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setText('');
    setPick(null);
    setBusy(false);
  }, [view.phase, view.turn, actingAs]);
  const send = (m: DoodleMove, lock = true) => {
    if (lock) {
      setBusy(true);
      setTimeout(() => setBusy(false), 1200);
    }
    sendMove(m);
  };

  const me = actingAs;
  const isDrawer = !!me && me === view.drawer;
  const drawing = view.phase === 'draw' && isDrawer;
  const canFake = view.phase === 'fake' && !!me && !isDrawer && !view.done.includes(me);
  const canVote = view.phase === 'vote' && !!me && !isDrawer && !view.done.includes(me);
  const revealed = view.phase === 'reveal' || view.phase === 'over';
  const left = useCountdown(view.deadline);
  const myFakeIdx = view.myFake ? view.options.findIndex((o) => o.text.toLowerCase() === view.myFake!.toLowerCase()) : -1;

  return (
    <div className={plain ? 'dd plain' : 'dd'}>
      <style href="arcade-dd-v1" precedence="default">
        {DOODLE_CSS}
      </style>
      <div className="dd-wrap">
        <header className="dd-head">
          <h1 className="dd-title">Dessine-moi l’Absurde</h1>
          <div className="dd-chips">
            <span className="dd-chip">
              Dessin <b>{view.turn}</b> / {view.turns}
            </span>
            <span className="dd-chip">
              Artiste <b>{name(view.drawer)}</b>
            </span>
            {left !== null && <span className="dd-chip dd-timer">{left}s</span>}
          </div>
        </header>

        {view.phase === 'pick' && isDrawer && view.choices ? (
          <section className="dd-panel">
            <div className="dd-kicker">{mode === 'hotseat' ? `${name(me)}, ` : ''}choisis ton sujet (en secret)</div>
            <div className="dd-choice">
              {view.choices.map((c, i) => (
                <button key={c} type="button" disabled={busy} onClick={() => send({ type: 'pick', index: i })}>
                  {c}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <div className="dd-main">
            <div>
              <Paper strokes={view.strokes} live={drawing} onStroke={(s) => send({ type: 'stroke', stroke: s }, false)} veil={veilText(view, me, name)} />
              {drawing && (
                <Tools onUndo={() => send({ type: 'undo' }, false)} onClear={() => send({ type: 'clear' }, false)} />
              )}
            </div>
            <div>
              {(drawing || revealed) && view.prompt && (
                <section className="dd-panel">
                  <div className="dd-kicker">{revealed ? 'C’était' : 'Ton sujet'}</div>
                  <div className="dd-prompt">{view.prompt}</div>
                </section>
              )}
              {(view.phase === 'vote' || revealed) && view.options.length > 0 && (
                <section className="dd-panel">
                  <div className="dd-kicker">{revealed ? 'Les propositions' : 'Quelle est la vraie réponse ?'}</div>
                  <div className="dd-opts" role={canVote ? 'radiogroup' : undefined}>
                    {view.options.map((o, i) => {
                      const mine = i === myFakeIdx;
                      return (
                        <button
                          key={i}
                          type="button"
                          role={canVote ? 'radio' : undefined}
                          aria-checked={canVote ? pick === i : undefined}
                          className={`dd-opt${pick === i || view.myVote === i ? ' sel' : ''}${mine && !revealed ? ' mine' : ''}${revealed && o.real ? ' real' : ''}`}
                          disabled={!canVote || mine}
                          onClick={() => setPick(i)}
                        >
                          <span className="t">{o.text}</span>
                          {mine && !revealed && <span className="m">ton leurre</span>}
                          {revealed && (
                            <span className="m">
                              {o.real ? 'La vraie réponse' : `Leurre de ${o.authors!.map(name).join(', ')}`}
                              {o.voters!.length ? ` · votes : ${o.voters!.map(name).join(', ')}` : ' · aucun vote'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              <section className="dd-panel">
                <div className="dd-kicker">Scores</div>
                <div className="dd-scores">
                  {[...view.players]
                    .sort((a, b) => b.score - a.score)
                    .map((p) => (
                      <div key={p.id} className="dd-score">
                        <span>
                          {p.name}
                          {p.id === viewer && mode === 'online' ? ' (toi)' : ''}
                          {view.phase !== 'pick' && view.phase !== 'draw' && view.done.includes(p.id) ? ' ✓' : ''}
                        </span>
                        <span>
                          {revealed && view.gains[p.id] ? <span className="g">+{view.gains[p.id]} </span> : null}
                          {p.score}
                        </span>
                      </div>
                    ))}
                </div>
              </section>
            </div>
          </div>
        )}

        <div className="dd-act" role="region" aria-label="Action">
          {drawing && (
            <>
              <p>
                Dessine : « {view.prompt} »<small>Pas de lettres ni de chiffres ! Les autres voient ton dessin en direct.</small>
              </p>
              <button className="dd-btn" disabled={busy} onClick={() => send({ type: 'done' })}>
                J’ai fini
              </button>
            </>
          )}
          {canFake && (
            <form
              className="dd-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) send({ type: 'fake', text: text.trim() });
              }}
            >
              <p>
                {mode === 'hotseat' ? `${name(me)}, ` : ''}invente un titre pour ce dessin.
                <small>Un leurre crédible : chaque joueur qui vote pour lui te rapporte 1 point.</small>
              </p>
              <input className="dd-input" value={text} maxLength={FAKE_MAX} placeholder="ex. un poulpe qui fait ses courses" aria-label="Ton leurre" autoFocus onChange={(e) => setText(e.target.value)} />
              <button className="dd-btn" disabled={busy || !text.trim()}>
                Proposer
              </button>
            </form>
          )}
          {canVote && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(me)}, ` : ''}vote pour la vraie réponse.<small>Bonne réponse : +2 points (et +1 pour l’artiste).</small>
              </p>
              <button className="dd-btn" disabled={busy || pick === null} onClick={() => send({ type: 'vote', option: pick! })}>
                Voter
              </button>
            </>
          )}
          {view.phase === 'reveal' && isDrawer && (
            <>
              <p>Bravo à tous ! Au suivant ?</p>
              <button className="dd-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                Dessin suivant
              </button>
            </>
          )}
          {!drawing && !canFake && !canVote && !(view.phase === 'reveal' && isDrawer) && !(view.phase === 'pick' && isDrawer) && <p>{waiting(view, name)}</p>}
        </div>
      </div>
    </div>
  );
}

function veilText(view: DoodleView, me: PlayerId | null, name: (id: PlayerId | null) => string): string | null {
  if (view.strokes.length) return null;
  if (view.phase === 'pick') return `${name(view.drawer)} choisit son sujet…`;
  if (view.phase === 'draw') return me === view.drawer ? null : `${name(view.drawer)} dessine…`;
  return 'Feuille blanche !';
}

function waiting(view: DoodleView, name: (id: PlayerId | null) => string): string {
  const d = name(view.drawer);
  switch (view.phase) {
    case 'pick':
      return `${d} choisit un sujet en secret…`;
    case 'draw':
      return `${d} dessine… Prépare ton leurre !`;
    case 'fake':
      return `Chacun invente un faux titre (${view.done.length}/${view.players.length - 1})…`;
    case 'vote':
      return `Vote en cours (${view.done.length}/${view.players.length - 1})…`;
    case 'reveal':
      return `${d} lance le dessin suivant.`;
    case 'over':
      return `Partie terminée ! ${view.winners.map(name).join(', ')} gagne.`;
  }
}

function useCountdown(deadline: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [deadline]);
  return deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
}

// ── Pinceau (partagé entre la feuille et la boîte à outils) ──
let brush = { c: 0, w: 1 };

function Tools({ onUndo, onClear }: { onUndo: () => void; onClear: () => void }) {
  const [, force] = useState(0);
  const set = (b: Partial<typeof brush>) => {
    brush = { ...brush, ...b };
    force((n) => n + 1);
  };
  return (
    <div className="dd-tools" aria-label="Outils de dessin">
      {COLORS.map((c, i) => (
        <button key={c} type="button" className={`dd-sw${brush.c === i ? ' sel' : ''}`} style={{ background: c }} aria-label={`Couleur ${i + 1}${i === COLORS.length - 1 ? ' (gomme)' : ''}`} onClick={() => set({ c: i })} />
      ))}
      {WIDTHS.map((w, i) => (
        <button key={w} type="button" className={`dd-wd${brush.w === i ? ' sel' : ''}`} aria-label={`Épaisseur ${i + 1}`} onClick={() => set({ w: i })}>
          <i style={{ width: 4 + w / 1.4, height: 4 + w / 1.4 }} />
        </button>
      ))}
      <button type="button" className="dd-btn ghost" onClick={onUndo}>
        Annuler
      </button>
      <button type="button" className="dd-btn ghost" onClick={onClear}>
        Effacer tout
      </button>
    </div>
  );
}

/** La feuille : affiche les traits reçus et, pour l'artiste, capture les nouveaux. */
function Paper({ strokes, live, onStroke, veil }: { strokes: Stroke[]; live: boolean; onStroke: (s: Stroke) => void; veil: string | null }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const current = useRef<number[] | null>(null);
  const pending = useRef<Stroke[]>([]);

  const paint = () => {
    const cv = canvas.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.max(1, Math.round(rect.width * dpr));
    if (cv.width !== px) {
      cv.width = px;
      cv.height = px;
    }
    const ctx = cv.getContext('2d')!;
    const k = px / SIZE;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, px, px);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const draw = (s: Stroke) => {
      ctx.strokeStyle = COLORS[s.c]!;
      ctx.lineWidth = WIDTHS[s.w]! * k * (s.c === COLORS.length - 1 ? 2.2 : 1);
      ctx.beginPath();
      ctx.moveTo(s.p[0]! * k, s.p[1]! * k);
      if (s.p.length === 2) ctx.lineTo(s.p[0]! * k + 0.1, s.p[1]! * k);
      for (let i = 2; i < s.p.length; i += 2) ctx.lineTo(s.p[i]! * k, s.p[i + 1]! * k);
      ctx.stroke();
    };
    // Les traits envoyés mais pas encore revenus du serveur restent affichés.
    pending.current = pending.current.filter((p) => !strokes.includes(p) && !strokes.some((s) => s.p === p.p || sameStroke(s, p)));
    for (const s of strokes) draw(s);
    for (const s of pending.current) draw(s);
    if (current.current) draw({ ...brush, p: current.current });
  };

  useEffect(paint);
  useEffect(() => {
    const ro = new ResizeObserver(() => paint());
    if (canvas.current) ro.observe(canvas.current);
    return () => ro.disconnect();
  });

  const at = (e: RPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * SIZE);
    const y = Math.round(((e.clientY - r.top) / r.height) * SIZE);
    return [Math.max(0, Math.min(SIZE, x)), Math.max(0, Math.min(SIZE, y))] as const;
  };
  const end = () => {
    const p = current.current;
    current.current = null;
    if (!p || p.length < 2) return;
    const s: Stroke = { c: brush.c, w: brush.w, p: p.slice(0, 1200) };
    pending.current.push(s);
    onStroke(s);
    paint();
  };

  return (
    <div className="dd-paper">
      <canvas
        ref={canvas}
        aria-label="Dessin"
        onPointerDown={
          live
            ? (e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                current.current = [...at(e)];
                paint();
              }
            : undefined
        }
        onPointerMove={
          live
            ? (e) => {
                const c = current.current;
                if (!c) return;
                const [x, y] = at(e);
                const dx = x - c[c.length - 2]!;
                const dy = y - c[c.length - 1]!;
                if (dx * dx + dy * dy < 16) return;
                c.push(x, y);
                if (c.length >= 1200) end();
                else paint();
              }
            : undefined
        }
        onPointerUp={live ? end : undefined}
        onPointerCancel={live ? end : undefined}
      />
      {veil && !live && <div className="veil">{veil}</div>}
    </div>
  );
}

function sameStroke(a: Stroke, b: Stroke): boolean {
  return a.c === b.c && a.w === b.w && a.p.length === b.p.length && a.p.every((v, i) => v === b.p[i]);
}
