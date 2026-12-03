'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { LINE_MAX, type ChainMove, type ChainView } from '../shared';
import { CHAIN_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<ChainView, ChainMove>;

export default function ChainBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [text, setText] = useState('');
  const [pick, setPick] = useState<{ story: number; line: number } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setText('');
    setPick(null);
    setBusy(false);
  }, [view.phase, view.round, actingAs]);
  const send = (m: ChainMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const me = actingAs;
  const canWrite = view.phase === 'write' && !!me && !view.done.includes(me) && !!view.task;
  const canVote = view.phase === 'vote' && !!me && !view.done.includes(me);
  const first = view.round === 1;

  return (
    <div className={plain ? 'ch2 plain' : 'ch2'}>
      <style href="arcade-ch2-v1" precedence="default">
        {CHAIN_CSS}
      </style>
      <div className="ch2-wrap">
        <header className="ch2-head">
          <h1 className="ch2-title">Histoires en Chaîne</h1>
          <div className="ch2-chips">
            {view.phase === 'write' ? (
              <span className="ch2-chip">
                Phrase <b>{view.round}</b> / {view.rounds}
              </span>
            ) : (
              <span className="ch2-chip">{view.phase === 'vote' ? 'Lecture et vote' : 'Fin'}</span>
            )}
            <span className="ch2-chip">
              <b>{view.players.length}</b> histoires
            </span>
          </div>
        </header>

        <div className="ch2-players">
          {view.players.map((p) => (
            <span key={p.id} className={`ch2-pl${view.done.includes(p.id) ? ' done' : ''}${view.winners.includes(p.id) ? ' on' : ''}`}>
              {p.name}
              {p.id === viewer && mode === 'online' && <small>(toi)</small>}
            </span>
          ))}
        </div>

        {view.phase === 'write' && (
          <div className="ch2-progress" style={{ marginBottom: 14 }} aria-label={`Phrase ${view.round} sur ${view.rounds}`}>
            {Array.from({ length: view.rounds }, (_, i) => (
              <span key={i} className={i < view.round ? 'on' : ''} />
            ))}
          </div>
        )}

        {view.phase === 'write' && view.task && (
          <div className="ch2-sheet">
            {view.task.previous ? (
              <>
                <div className="lbl">La phrase précédente, de {name(view.task.previousBy)}</div>
                <div className="ch2-hand">« {view.task.previous} »</div>
                <div className="ch2-fold">Le reste de l’histoire est plié : à toi d’imaginer la suite.</div>
              </>
            ) : (
              <>
                <div className="lbl">{first ? 'Tu commences une histoire' : 'Suite'}</div>
                <div className="ch2-hand">{view.task.theme ? `Thème : ${view.task.theme}` : 'Page blanche : écris la première phrase.'}</div>
              </>
            )}
            {view.written && (
              <div style={{ marginTop: 12 }}>
                <div className="lbl">Ta phrase</div>
                <div className="ch2-hand">« {view.written} »</div>
              </div>
            )}
          </div>
        )}

        {view.stories && (
          <>
            {view.stories.map((st, k) => (
              <article key={k} className="ch2-sheet ch2-story">
                <h3>{st.theme ?? `Histoire n° ${k + 1}`}</h3>
                {st.lines.map((l, j) => {
                  const mine = l.by === me;
                  const sel = (pick?.story === k && pick.line === j) || (view.myVote?.story === k && view.myVote.line === j);
                  return (
                    <button
                      key={j}
                      type="button"
                      className={`ch2-line${canVote && !mine ? ' vote' : ''}${sel ? ' sel' : ''}${canVote && mine ? ' mine' : ''}`}
                      disabled={!canVote || mine}
                      onClick={() => setPick({ story: k, line: j })}
                    >
                      <span className="ch2-hand">{l.text}</span>
                      <span className="by">— {name(l.by)}</span>
                      {l.votes ? <span className="v">♥ {l.votes}</span> : null}
                    </button>
                  );
                })}
              </article>
            ))}
          </>
        )}

        <div className="ch2-act" role="region" aria-label="Action">
          {canWrite && (
            <form
              style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim().length >= 2) send({ type: 'write', text: text.trim() });
              }}
            >
              <p>
                {mode === 'hotseat' ? `${name(me)}, ` : ''}
                {view.task!.previous ? 'écris la suite en une phrase.' : 'écris la première phrase.'}
                <small>Les autres ne verront que ta phrase, jusqu’à la grande lecture finale.</small>
              </p>
              <textarea className="ch2-area" value={text} maxLength={LINE_MAX} placeholder="Il était une fois…" aria-label="Ta phrase" autoFocus onChange={(e) => setText(e.target.value)} />
              <div className="ch2-row" style={{ justifyContent: 'space-between' }}>
                <span className="ch2-muted">
                  {text.length} / {LINE_MAX}
                </span>
                <button className="ch2-btn" disabled={busy || text.trim().length < 2}>
                  Plier la feuille et passer
                </button>
              </div>
            </form>
          )}
          {canVote && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(me)}, ` : ''}lisez les histoires, puis choisis ta phrase préférée.<small>Pas la tienne ! Touche une phrase pour la sélectionner.</small>
              </p>
              <button className="ch2-btn" disabled={busy || !pick} onClick={() => send({ type: 'vote', ...pick! })}>
                Voter
              </button>
            </>
          )}
          {!canWrite && !canVote && (
            <p>
              {view.phase === 'write'
                ? `Chacun écrit sa phrase (${view.done.length}/${view.players.length})…`
                : view.phase === 'vote'
                  ? `Vote en cours (${view.done.length}/${view.players.length})…`
                  : `Plume d’or : ${view.winners.map(name).join(', ')} !`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
