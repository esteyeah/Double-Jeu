'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { CLUE_MAX, type EchoMove, type EchoView } from '../shared';
import { ECHO_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<EchoView, EchoMove>;

export default function EchoBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setText('');
    setBusy(false);
  }, [view.phase, view.card, actingAs]);
  const send = (m: EchoMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const me = actingAs ?? viewer;
  const iGuess = me === view.guesser;
  const mine = view.clues.find((c) => c.by === me);
  const canClue = view.phase === 'clues' && !!actingAs && !iGuess && !view.done.includes(actingAs);
  const canGuess = view.phase === 'guess' && actingAs === view.guesser;
  const canNext = view.phase === 'reveal' && actingAs === view.guesser;
  const revealed = view.phase === 'reveal' || view.phase === 'over';
  const results = Array.from({ length: view.total }, (_, i) => (i < view.score ? 'ok' : i < view.score + view.lost ? 'ko' : ''));

  return (
    <div className={plain ? 'ec plain' : 'ec'}>
      <style href="arcade-ec-v1" precedence="default">
        {ECHO_CSS}
      </style>
      <div className="ec-wrap">
        <header className="ec-head">
          <h1 className="ec-title">Écho</h1>
          <div className="ec-chips">
            <span className="ec-chip">
              Carte <b>{Math.min(view.card, view.total)}</b> / {view.total}
            </span>
            <span className="ec-chip">
              Trouvées <b>{view.score}</b>
            </span>
            <span className="ec-chip">
              Perdues <b>{view.lost}</b>
            </span>
          </div>
        </header>

        <div className="ec-players">
          {view.players.map((p) => (
            <span key={p.id} className={`ec-pl${p.id === view.guesser ? ' on' : ''}${view.phase === 'clues' && view.done.includes(p.id) ? ' done' : ''}`}>
              {p.name}
              {p.id === view.guesser && <small>devine</small>}
              {p.id === viewer && mode === 'online' && <small>(toi)</small>}
            </span>
          ))}
        </div>

        <div className={`ec-card${view.word ? '' : ' secret'}`}>
          <div>
            <div className="ec-kicker">{revealed ? 'Le mot était' : view.word ? 'Mot mystère' : `${name(view.guesser)} doit deviner`}</div>
            <div className="ec-big">{revealed ? view.last?.word : (view.word ?? '?')}</div>
            {!revealed && !view.word && <p className="ec-muted">Le mot est caché à {iGuess ? 'toi' : 'cet écran'}. Les indices arrivent…</p>}
            {revealed && view.last && (
              <div className={`ec-verdict ${view.last.outcome === 'ok' ? 'ok' : 'bad'}`}>
                {view.last.outcome === 'ok'
                  ? `Trouvé ! « ${view.last.guess} »`
                  : view.last.outcome === 'pass'
                    ? `${name(view.guesser)} a passé : carte perdue.`
                    : `« ${view.last.guess} »… raté ! Cette carte et la suivante sont perdues.`}
              </div>
            )}
          </div>
        </div>

        {view.phase !== 'clues' && (
          <section className="ec-panel" aria-label="Indices">
            <div className="ec-kicker">Indices</div>
            <div className="ec-clues">
              {view.clues.map((c) => (
                <div key={c.by} className={`ec-clue${c.out ? ' out' : ''}${c.text === null ? ' hidden' : ''}`}>
                  {c.out && <span className="tag">{c.why === 'double' ? 'en double' : 'trop proche'}</span>}
                  <div className="w">{c.text ?? 'annulé'}</div>
                  <div className="by">{name(c.by)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="ec-panel" aria-label="Partie">
          <div className="ec-kicker">Progression</div>
          <div className="ec-meter">
            {results.map((r, i) => (
              <span key={i} className={r} />
            ))}
          </div>
        </section>

        <div className="ec-act" role="region" aria-label="Action">
          {canClue && (
            <form
              className="ec-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) send({ type: 'clue', text: text.trim() });
              }}
            >
              <p>
                {mode === 'hotseat' ? `${name(actingAs)}, ` : ''}écris UN mot pour aider {name(view.guesser)}.
                <small>Attention : si quelqu’un d’autre écrit le même, vos deux indices s’annulent.</small>
              </p>
              <input
                className="ec-input"
                value={text}
                maxLength={CLUE_MAX}
                placeholder="Ton indice"
                aria-label="Ton indice"
                autoFocus
                onChange={(e) => setText(e.target.value.replace(/\s/g, ''))}
              />
              <button className="ec-btn" disabled={busy || !text.trim()}>
                Envoyer
              </button>
            </form>
          )}
          {canGuess && (
            <form
              className="ec-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) send({ type: 'guess', text: text.trim() });
              }}
            >
              <p>
                {name(actingAs)}, quel est le mot mystère ?<small>Une seule proposition. Dans le doute, passer ne coûte qu’une carte.</small>
              </p>
              <input className="ec-input" value={text} maxLength={40} placeholder="Ta réponse" aria-label="Ta réponse" autoFocus onChange={(e) => setText(e.target.value)} />
              <button type="button" className="ec-btn ghost" disabled={busy} onClick={() => send({ type: 'pass' })}>
                Passer
              </button>
              <button className="ec-btn" disabled={busy || !text.trim()}>
                Deviner
              </button>
            </form>
          )}
          {canNext && (
            <>
              <p>Prêts pour la carte suivante ?</p>
              <button className="ec-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                Carte suivante
              </button>
            </>
          )}
          {!canClue && !canGuess && !canNext && (
            <p>
              {view.phase === 'clues'
                ? mine?.text
                  ? `Ton indice : « ${mine.text} ». En attente des autres (${view.done.length}/${view.clues.length})…`
                  : `Les indices s’écrivent en secret (${view.done.length}/${view.clues.length})…`
                : view.phase === 'guess'
                  ? `${name(view.guesser)} réfléchit…`
                  : view.phase === 'reveal'
                    ? `${name(view.guesser)} passe à la carte suivante.`
                    : `Partie terminée : ${view.score} / ${view.total}.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
