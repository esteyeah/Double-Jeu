'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { WINS, type Disc, type TrapsMove, type TrapsView } from '../shared';
import { TRAPS_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<TrapsView, TrapsMove>;

export default function TrapsBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

const DISC_LABEL: Record<Disc, string> = { gold: 'Or', trap: 'Piège' };

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [disc, setDisc] = useState<Disc | null>(null);
  const [n, setN] = useState(1);
  const [busy, setBusy] = useState(false);
  const minBid = view.bid ? view.bid.n + 1 : 1;
  useEffect(() => {
    setDisc(null);
    setN(minBid);
    setBusy(false);
  }, [view.phase, view.current, view.bid?.n, view.totalPlaced, actingAs, minBid]);
  const send = (m: TrapsMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const me = view.me;
  const myTurn = !!actingAs && view.current === actingAs;
  const canPlace = view.phase === 'place' && !!actingAs && !view.ready.includes(actingAs) && !!me?.hand.length;
  const canTurn = view.phase === 'turn' && myTurn;
  const canBid = view.phase === 'bid' && myTurn;
  const canFlip = view.phase === 'reveal' && myTurn;
  const canNext = view.phase === 'result' && myTurn;
  const opened = view.players.reduce((k, p) => k + p.opened.length, 0);
  const has = (d: Disc) => !!me?.hand.includes(d);

  const Picker = () => (
    <div className="tp-hand" role="radiogroup" aria-label="Coffre à poser">
      {(['gold', 'trap'] as Disc[]).map((d) => (
        <button key={d} type="button" role="radio" aria-checked={disc === d} className={`tp-disc${disc === d ? ' sel' : ''}`} disabled={!has(d)} onClick={() => setDisc(d)}>
          <span className={`tp-chest ${d}`} /> {DISC_LABEL[d]} ({me?.hand.filter((x) => x === d).length ?? 0})
        </button>
      ))}
    </div>
  );
  const Stepper = ({ max }: { max: number }) => (
    <span className="tp-step" aria-label="Nombre de coffres annoncés">
      <button type="button" onClick={() => setN((v) => Math.max(minBid, v - 1))} aria-label="Moins">
        −
      </button>
      <b>{n}</b>
      <button type="button" onClick={() => setN((v) => Math.min(max, v + 1))} aria-label="Plus">
        +
      </button>
    </span>
  );

  return (
    <div className={plain ? 'tp plain' : 'tp'}>
      <style href="arcade-tp-v1" precedence="default">
        {TRAPS_CSS}
      </style>
      <div className="tp-wrap">
        <header className="tp-head">
          <h1 className="tp-title">Coffres Piégés</h1>
          <div className="tp-chips">
            <span className="tp-chip">
              Coffres posés <b>{view.totalPlaced}</b>
            </span>
            {view.bid && (
              <span className="tp-chip">
                Enchère <b>{view.bid.n}</b> par {name(view.bid.by)}
              </span>
            )}
            <span className="tp-chip">{WINS} manches pour gagner</span>
          </div>
        </header>

        {view.last && (view.phase === 'result' || view.phase === 'over') && (
          <div className={`tp-banner ${view.last.success ? 'win' : 'lose'}`}>
            <div className="tp-big">{view.last.success ? 'Que de l’or !' : 'Clac ! Un piège !'}</div>
            <p className="tp-muted">
              {view.last.success
                ? `${name(view.last.by)} ouvre ses ${view.last.n} coffres sans encombre et gagne la manche.`
                : `${name(view.last.by)} tombe sur le piège de ${view.last.trapOf === view.last.by ? 'sa propre pile' : name(view.last.trapOf)} et perd un coffre${view.last.lostDisc ? ` (${view.last.lostDisc === 'trap' ? 'son piège' : 'un coffre d’or'})` : ''}.${view.last.eliminated ? ' Plus aucun coffre : éliminé !' : ''}`}
            </p>
          </div>
        )}

        <div className="tp-seats">
          {view.players.map((p) => {
            const pickable = canFlip && p.id !== actingAs && p.opened.length < p.stack;
            const closed = p.stack - p.opened.length;
            const Tag = pickable ? 'button' : 'div';
            return (
              <Tag
                key={p.id}
                type={pickable ? 'button' : undefined}
                className={`tp-seat${p.id === view.current ? ' turn' : ''}${pickable ? ' pick' : ''}${p.alive ? '' : ' dead'}`}
                onClick={pickable ? () => send({ type: 'flip', player: p.id }) : undefined}
                aria-label={pickable ? `Ouvrir le coffre du dessus de ${p.name}` : undefined}
              >
                <span className="nm">
                  <span>
                    {p.name}
                    {p.id === viewer && mode === 'online' && <small> (toi)</small>}
                  </span>
                  <span className="tp-stars" aria-label={`${p.wins} manche(s) gagnée(s)`}>
                    {'★'.repeat(p.wins)}
                    <span style={{ opacity: 0.25 }}>{'★'.repeat(Math.max(0, WINS - p.wins))}</span>
                  </span>
                </span>
                <span className="tp-stack" aria-label={`${p.stack} coffre(s) posé(s)`}>
                  {Array.from({ length: closed }, (_, i) => (
                    <span key={`c${i}`} className="tp-chest" />
                  ))}
                  {[...p.opened].reverse().map((d, i) => (
                    <span key={`o${i}`} className={`tp-chest ${d}`} />
                  ))}
                </span>
                <span className="tp-row" style={{ gap: 6 }}>
                  <span className="tp-owned" aria-label={`${p.owned} coffre(s) en tout`}>
                    {Array.from({ length: p.owned }, (_, i) => (
                      <i key={i} />
                    ))}
                  </span>
                  {!p.alive && <span className="tp-badge">éliminé</span>}
                  {p.passed && view.phase === 'bid' && <span className="tp-badge">passe</span>}
                  {view.bid?.by === p.id && view.phase !== 'result' && <span className="tp-badge hot">mise {view.bid.n}</span>}
                  {view.phase === 'place' && view.ready.includes(p.id) && <span className="tp-badge">prêt</span>}
                </span>
              </Tag>
            );
          })}
        </div>

        {me && (me.hand.length > 0 || me.stack.length > 0) && (
          <section className="tp-panel" aria-label="Mes coffres">
            <div className="tp-kicker">{mode === 'hotseat' ? `Coffres de ${name(actingAs ?? viewer)}` : 'Mes coffres'} (secret)</div>
            <div className="tp-row">
              <span className="tp-muted">Posés :</span>
              {me.stack.length ? me.stack.map((d, i) => <span key={i} className={`tp-chest ${d}`} />) : <span className="tp-muted">aucun</span>}
              <span className="tp-muted" style={{ marginLeft: 12 }}>
                En main :
              </span>
              {me.hand.length ? me.hand.map((d, i) => <span key={i} className={`tp-chest ${d}`} />) : <span className="tp-muted">aucun</span>}
            </div>
          </section>
        )}

        <div className="tp-act" role="region" aria-label="Action">
          {canPlace && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(actingAs)}, ` : ''}pose ton premier coffre, face cachée.<small>Personne ne saura si c’est de l’or ou un piège.</small>
              </p>
              <Picker />
              <button className="tp-btn" disabled={busy || !disc} onClick={() => send({ type: 'place', disc: disc! })}>
                Poser
              </button>
            </>
          )}
          {canTurn && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(actingAs)} : ` : ''}pose un coffre de plus, ou lance les enchères.
                <small>Annoncer combien de coffres tu ouvriras sans piège (au plus {view.totalPlaced}).</small>
              </p>
              {me!.hand.length > 0 && (
                <>
                  <Picker />
                  <button className="tp-btn ghost" disabled={busy || !disc} onClick={() => send({ type: 'add', disc: disc! })}>
                    Poser ce coffre
                  </button>
                </>
              )}
              <Stepper max={view.totalPlaced} />
              <button className="tp-btn" disabled={busy} onClick={() => send({ type: 'bid', n })}>
                J’en ouvre {n}
              </button>
            </>
          )}
          {canBid && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(actingAs)} : ` : ''}
                {name(view.bid!.by)} annonce {view.bid!.n}. Tu surenchéris ?<small>Le dernier en lice devra ouvrir.</small>
              </p>
              {minBid <= view.totalPlaced && (
                <>
                  <Stepper max={view.totalPlaced} />
                  <button className="tp-btn" disabled={busy} onClick={() => send({ type: 'bid', n })}>
                    J’en ouvre {n}
                  </button>
                </>
              )}
              <button className="tp-btn ghost" disabled={busy} onClick={() => send({ type: 'pass' })}>
                Je passe
              </button>
            </>
          )}
          {canFlip && (
            <p>
              {name(actingAs)}, ta pile est ouverte : encore {view.bid!.n - opened} coffre{view.bid!.n - opened > 1 ? 's' : ''} à ouvrir.
              <small>Touche la pile d’un autre pirate pour ouvrir son coffre du dessus.</small>
            </p>
          )}
          {canNext && (
            <>
              <p>{name(actingAs)} commence la manche suivante.</p>
              <button className="tp-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                Manche suivante
              </button>
            </>
          )}
          {!canPlace && !canTurn && !canBid && !canFlip && !canNext && <p>{waiting(view, name)}</p>}
        </div>
      </div>
    </div>
  );
}

function waiting(view: TrapsView, name: (id: PlayerId | null) => string): string {
  switch (view.phase) {
    case 'place':
      return `Chacun pose son premier coffre en secret (${view.ready.length}/${view.players.filter((p) => p.alive).length})…`;
    case 'turn':
      return `${name(view.current)} pose un coffre ou lance les enchères…`;
    case 'bid':
      return `${name(view.current)} doit surenchérir ou passer (enchère : ${view.bid?.n}).`;
    case 'reveal':
      return `${name(view.current)} ouvre les coffres…`;
    case 'result':
      return `${name(view.current)} lance la manche suivante.`;
    case 'over':
      return `${view.winners.map(name).join(', ')} remporte la partie !`;
  }
}
