'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import type { TrollMove, TrollView } from '../shared';
import { TROLL_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<TrollView, TrollMove>;

export default function TrollBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [flip, setFlip] = useState(false);
  const [pick, setPick] = useState<PlayerId[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setFlip(false);
    setPick([]);
    setBusy(false);
  }, [view.phase, view.round, actingAs]);
  const send = (m: TrollMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const me = actingAs;
  const role = view.me;
  const canSee = view.phase === 'roles' && !!me && !view.done.includes(me) && !!role;
  const canVote = view.phase === 'vote' && !!me && !view.done.includes(me);
  const n = view.trollCount;
  const secret = n === null;
  const cap = view.maxTrolls;
  const many = secret || n! > 1;
  const who = mode === 'hotseat' && me ? `${name(me)}, ` : '';
  const r = view.report;

  return (
    <div className={plain ? 'tr plain' : 'tr'}>
      <style href="arcade-tr-v1" precedence="default">
        {TROLL_CSS}
      </style>
      <div className="tr-wrap">
        <header className="tr-head">
          <h1 className="tr-title">Le Trolleur</h1>
          <div className="tr-chips">
            <span className="tr-chip">
              Partie <b>{view.round}</b> / {view.rounds}
            </span>
            <span className="tr-chip">
              {secret ? (
                <>
                  <b>?</b> trolleur(s) parmi <b>{view.players.length}</b> — aléatoire
                </>
              ) : (
                <>
                  <b>{n}</b> trolleur{n! > 1 ? 's' : ''} parmi <b>{view.players.length}</b>
                </>
              )}
            </span>
          </div>
        </header>

        <div className="tr-players">
          {view.players.map((p) => (
            <span key={p.id} className={`tr-pl${view.done.includes(p.id) ? ' done' : ''}`}>
              {p.name}
              {p.id === viewer && mode === 'online' && <small>(toi)</small>}
              <b>{view.scores[p.id] ?? 0}</b>
            </span>
          ))}
        </div>

        {canSee && (
          <section className="tr-panel">
            <div className="tr-kicker">{who}pioche ta carte, sans la montrer</div>
            <div className="tr-cardzone">
              <button type="button" className={`tr-card${flip ? ' flip' : ''}`} onClick={() => setFlip((f) => !f)} aria-label={flip ? 'Cacher ma carte' : 'Retourner ma carte'}>
                <div className="tr-card-in">
                  <div className="tr-face tr-back">
                    <span className="big">?</span>
                    Touche pour retourner
                  </div>
                  <div className={`tr-face tr-front ${role!.troll ? 'troll' : 'normal'}`}>
                    <span className="ico" aria-hidden="true">{role!.troll ? '😈' : '🎮'}</span>
                    <span className="role">{role!.troll ? 'Trolleur' : 'Joueur normal'}</span>
                    <small>
                      {role!.troll
                        ? role!.allies.length
                          ? `Fais perdre l’équipe sans te faire cramer. Ton complice : ${role!.allies.map(name).join(', ')}.`
                          : 'Fais perdre l’équipe sans te faire cramer.'
                        : 'Joue pour gagner et repère le trolleur.'}
                    </small>
                  </div>
                </div>
              </button>
            </div>
            <div className="tr-act">
              <button className="tr-btn" disabled={busy || !flip} onClick={() => send({ type: 'seen' })}>
                J’ai vu, je cache ma carte
              </button>
            </div>
          </section>
        )}

        {view.phase === 'play' && (
          <section className="tr-panel tr-act">
            <p>
              <b>Lancez votre partie de jeu vidéo !</b>
              <small>
                {secret
                  ? 'Les joueurs normaux jouent pour gagner. Combien de trolleurs ? Peut-être plusieurs… peut-être aucun.'
                  : `Les joueurs normaux jouent pour gagner, le${many ? 's' : ''} trolleur${many ? 's' : ''} sabote${many ? 'nt' : ''} en douce.`}{' '}
                Quand c’est fini, dites comment ça s’est terminé.
              </small>
            </p>
            {me && (
              <>
                <button className="tr-btn" disabled={busy} onClick={() => send({ type: 'end', won: true })}>
                  On a gagné
                </button>
                <button className="tr-btn alt" disabled={busy} onClick={() => send({ type: 'end', won: false })}>
                  On a perdu
                </button>
              </>
            )}
          </section>
        )}

        {canVote && (
          <section className="tr-panel">
            <div className="tr-kicker">
              {who}
              {secret ? `qui a trollé ? (0 à ${cap} suspects, un innocent désigné coûte 1 point)` : `qui ${n! > 1 ? `sont les ${n} trolleurs` : 'est le trolleur'} ?`}
            </div>
            <div className="tr-pick">
              {view.players
                .filter((p) => p.id !== me)
                .map((p) => {
                  const sel = pick.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`tr-opt${sel ? ' sel' : ''}`}
                      aria-pressed={sel}
                      disabled={!sel && pick.length >= cap}
                      onClick={() => setPick((x) => (sel ? x.filter((y) => y !== p.id) : [...x, p.id]))}
                    >
                      {p.name}
                    </button>
                  );
                })}
            </div>
            <div className="tr-act">
              <button className="tr-btn red" disabled={busy || (secret ? pick.length > cap : pick.length !== n)} onClick={() => send({ type: 'vote', targets: pick })}>
                {secret && !pick.length ? 'Personne n’a trollé' : 'Désigner'}
              </button>
            </div>
          </section>
        )}

        {r && (
          <section className="tr-panel">
            <div className="tr-banner">
              {r.won ? 'L’équipe a gagné la partie' : 'L’équipe a perdu la partie'}
              {view.config.trolls === 'random' && <small style={{ display: 'block', fontSize: 14, opacity: 0.8 }}>{r.trolls.length ? `Il y avait ${r.trolls.length} trolleur${r.trolls.length > 1 ? 's' : ''}.` : 'Il n’y avait aucun trolleur !'}</small>}
            </div>
            <div className="tr-rows">
              {view.players.map((p) => {
                const isT = r.trolls.includes(p.id);
                const by = Object.entries(r.votes)
                  .filter(([, v]) => v.includes(p.id))
                  .map(([id]) => name(id));
                return (
                  <div key={p.id} className={`tr-row${isT ? ' troll' : ''}`}>
                    <span className="who">{p.name}</span>
                    <span className="tag">{isT ? (r.caught.includes(p.id) ? 'Trolleur cramé' : 'Trolleur') : 'Normal'}</span>
                    <span className="meta">{by.length ? `désigné par ${by.join(', ')}` : 'personne ne l’a désigné'}</span>
                    <span className="gain">+{r.gains[p.id] ?? 0}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="tr-act" role="region" aria-label="Action">
          {view.phase === 'reveal' && me && (
            <button className="tr-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
              {view.round >= view.rounds ? 'Voir le classement final' : 'Partie suivante : nouvelles cartes'}
            </button>
          )}
          {view.phase === 'roles' && !canSee && <p>Chacun pioche sa carte en secret ({view.done.length}/{view.players.length})…</p>}
          {view.phase === 'vote' && !canVote && <p>Vote en cours ({view.done.length}/{view.players.length})…</p>}
          {view.phase === 'over' && <p>Victoire : {view.winners.map(name).join(', ')} !</p>}
        </div>
      </div>
    </div>
  );
}
