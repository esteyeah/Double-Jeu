'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import type { FsMove, FsView, ViewEntry } from '../shared';
import { DreamCard, Zoomable } from './DreamCard';
import { FS_CSS } from './theme';

export { skin } from './skin';
export { DreamCard } from './DreamCard';

type Props = BoardProps<FsView, FsMove>;

export default function BluffBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [sel, setSel] = useState<number | string | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setSel(null);
    setText('');
    setBusy(false);
  }, [view.phase, view.round, actingAs]);
  const send = (m: FsMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const images = view.mode !== 'questions';
  const open = view.phase === 'reveal' || view.phase === 'over';
  const me = actingAs;
  const isTeller = me !== null && me === view.teller;
  const pending = (phase: FsView['phase']) => view.phase === phase && !!me && !view.done.includes(me);
  const canTell = view.phase === 'tell' && isTeller;
  const canPick = pending('pick') && !isTeller;
  const canWrite = pending('write');
  const canVote = pending('vote') && !isTeller;
  const canNext = view.phase === 'reveal' && !!me && (!images || isTeller);
  const who = mode === 'hotseat' && me ? `${name(me)}, ` : '';
  const ranking = [...view.players].sort((a, b) => (view.scores[b.id] ?? 0) - (view.scores[a.id] ?? 0));

  return (
    <div className={plain ? 'fs plain' : 'fs'}>
      <style href="arcade-fs-v1" precedence="default">
        {FS_CSS}
      </style>
      <div className="fs-wrap">
        <header className="fs-head">
          <h1 className="fs-title">Trompe-l’Œil</h1>
          <div className="fs-chips">
            <span className="fs-chip">{images ? 'Images' : 'Questions'}</span>
            <span className="fs-chip">
              {images ? 'Tour' : 'Question'} <b>{Math.min(view.round, view.total)}</b> / {view.total}
            </span>
          </div>
        </header>

        <div className="fs-players">
          {ranking.map((p) => (
            <span key={p.id} className={`fs-pl${p.id === view.teller ? ' on' : ''}${view.done.includes(p.id) ? ' done' : ''}`}>
              {p.name}
              <b>{view.scores[p.id] ?? 0}</b>
              {open && (view.gains[p.id] ?? 0) > 0 && <em>+{view.gains[p.id]}</em>}
              {p.id === view.teller && <small>conte</small>}
              {p.id === viewer && mode === 'online' && <small>(toi)</small>}
            </span>
          ))}
        </div>

        {/* L'énoncé du tour : indice du conteur, ou question loufoque. */}
        {images ? (
          view.clue !== null ? (
            <div className="fs-prompt">
              <div className="fs-kicker">Indice de {name(view.teller)}</div>
              <div className="fs-big">« {view.clue} »</div>
            </div>
          ) : (
            <div className="fs-prompt">
              <div className="fs-kicker">Conteur : {name(view.teller)}</div>
              <p className="fs-muted">{canTell ? 'Choisis une de tes images, puis donne un indice : ni trop clair, ni trop obscur !' : `${name(view.teller)} choisit une image en secret et prépare son indice…`}</p>
            </div>
          )
        ) : (
          view.question && (
            <div className="fs-prompt">
              <div className="fs-kicker">Question</div>
              <div className="fs-big q">{view.question}</div>
              {open && view.answer && (
                <p className="fs-answer">
                  Vraie réponse : <b>{view.answer}</b>
                </p>
              )}
            </div>
          )
        )}

        {/* Ma main (images) : pour conter ou jouer une image. */}
        {images && (canTell || canPick) && view.hand && (
          <section className="fs-panel" aria-label="Ma main">
            <div className="fs-kicker">{canTell ? 'Ta main : choisis l’image à faire deviner' : 'Ta main : quelle image colle le mieux à l’indice ?'}</div>
            <div className="fs-hand">
              {view.hand.map((c) => (
                <Zoomable key={c} id={c}>
                  <button type="button" className={`fs-cardbtn${sel === c ? ' sel' : ''}`} aria-pressed={sel === c} onClick={() => setSel(c)}>
                    <DreamCard id={c} />
                  </button>
                </Zoomable>
              ))}
            </div>
          </section>
        )}
        {images && !canTell && !canPick && view.myCard !== null && !open && (
          <section className="fs-panel fs-mine" aria-label="Mon image">
            <div className="fs-kicker">Ton image</div>
            <div className="fs-one">
              <Zoomable id={view.myCard}>
                <DreamCard id={view.myCard} />
              </Zoomable>
            </div>
          </section>
        )}

        {/* Les choix sur la table : vote, puis révélation. */}
        {(view.phase === 'vote' || open) && view.entries.length > 0 && (
          <section className="fs-panel" aria-label="Propositions">
            <div className="fs-kicker">{open ? 'Qui avait quoi ?' : images ? 'Quelle image est celle du conteur ?' : 'Quelle est la vraie réponse ?'}</div>
            <div className={images ? 'fs-table' : 'fs-opts'}>
              {view.entries.map((e, i) => (
                <Entry
                  key={e.id}
                  e={e}
                  n={i + 1}
                  images={images}
                  open={open}
                  name={name}
                  mine={e.id === view.mine}
                  voted={!open && e.id === view.myVote}
                  selected={!open && sel === e.id}
                  disabled={!canVote || e.id === view.mine}
                  onPick={() => setSel(e.id)}
                  teller={view.teller}
                />
              ))}
            </div>
          </section>
        )}

        <div className="fs-act" role="region" aria-label="Action">
          {canTell && (
            <form
              className="fs-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (typeof sel === 'number' && text.trim()) send({ type: 'tell', card: sel, clue: text.trim() });
              }}
            >
              <input className="fs-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ton indice" placeholder={sel === null ? 'Choisis d’abord une image…' : 'Un mot, une phrase, un titre de chanson…'} maxLength={80} autoComplete="off" />
              <button className="fs-btn" disabled={busy || typeof sel !== 'number' || !text.trim()}>
                Raconter
              </button>
            </form>
          )}
          {canPick && (
            <>
              <p>
                {who}joue l’image qui colle à l’indice<small>Le but : que les autres la prennent pour celle du conteur.</small>
              </p>
              <button type="button" className="fs-btn" disabled={busy || typeof sel !== 'number'} onClick={() => typeof sel === 'number' && send({ type: 'pick', card: sel })}>
                Jouer cette image
              </button>
            </>
          )}
          {canWrite && (
            <form
              className="fs-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) send({ type: 'write', text: text.trim() });
              }}
            >
              <p>
                {who}invente une fausse réponse<small>Crédible ! Chaque joueur qui tombe dedans te rapporte un point.</small>
              </p>
              <input className="fs-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ta fausse réponse" placeholder="Ta fausse réponse" maxLength={80} autoComplete="off" />
              <button className="fs-btn" disabled={busy || !text.trim()}>
                Valider
              </button>
            </form>
          )}
          {canVote && (
            <>
              <p>
                {who}
                {images ? 'vote pour l’image du conteur' : 'vote pour la vraie réponse'}
                <small>Pas la tienne !</small>
              </p>
              <button type="button" className="fs-btn" disabled={busy || typeof sel !== 'string'} onClick={() => typeof sel === 'string' && send({ type: 'vote', entry: sel })}>
                Voter
              </button>
            </>
          )}
          {!canTell && !canPick && !canWrite && !canVote && !open && (
            <p>
              {view.phase === 'tell'
                ? `${name(view.teller)} prépare son indice…`
                : view.phase === 'pick'
                  ? 'Les autres choisissent leur image…'
                  : view.phase === 'write'
                    ? 'Chacun invente son mensonge…'
                    : 'Les votes arrivent…'}
              {view.phase !== 'tell' && (
                <small>
                  {view.done.length} / {view.phase === 'write' ? view.players.length : view.players.length - (images ? 1 : 0)} prêts
                </small>
              )}
            </p>
          )}
          {view.phase === 'reveal' && (
            <>
              <p>
                Révélation !<small>{canNext ? 'On continue quand tout le monde a bien ri.' : `On attend ${images ? name(view.teller) : 'la suite'}…`}</small>
              </p>
              {canNext && (
                <button type="button" className="fs-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                  {view.round >= view.total ? 'Voir le classement' : images ? 'Tour suivant' : 'Question suivante'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Entry({
  e,
  n,
  images,
  open,
  name,
  mine,
  voted,
  selected,
  disabled,
  onPick,
  teller,
}: {
  e: ViewEntry;
  n: number;
  images: boolean;
  open: boolean;
  name: (id: PlayerId | null) => string;
  mine: boolean;
  voted: boolean;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
  teller: PlayerId | null;
}) {
  const cls = `fs-entry${selected || voted ? ' sel' : ''}${open && e.truth ? ' truth' : ''}${mine ? ' mine' : ''}`;
  const meta = open ? (
    <span className="fs-meta">
      {e.truth ? (images ? `Image de ${name(teller)}` : 'La vraie réponse') : `${images ? 'Image' : 'Mensonge'} de ${e.owners!.map(name).join(' et ')}`}
      {' · '}
      {e.votes!.length ? `votes : ${e.votes!.map(name).join(', ')}` : 'aucun vote'}
    </span>
  ) : mine ? (
    <span className="fs-meta">{images ? 'Ton image' : 'Ton mensonge'}</span>
  ) : null;
  const btn = (
    <button type="button" className={cls} aria-pressed={selected} disabled={open || disabled} onClick={onPick}>
      {images ? (
        <>
          <span className="fs-num">{n}</span>
          <DreamCard id={e.card!} />
        </>
      ) : (
        <span className="fs-text">{e.text}</span>
      )}
      {meta}
    </button>
  );
  return images ? <Zoomable id={e.card!}>{btn}</Zoomable> : btn;
}
