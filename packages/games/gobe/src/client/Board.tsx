'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import type { GmMove, GmView } from '../shared';
import { GM_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<GmView, GmMove>;

export default function GobeBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

const ICON = ['🐸', '🦎'];
const LETTER = ['A', 'B', 'C'];

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [sel, setSel] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setSel(null);
    setText('');
    setBusy(false);
  }, [view.phase, view.round, actingAs]);
  const send = (m: GmMove) => {
    setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 1200);
  };

  const me = actingAs;
  const myTeam = me === null ? view.myTeam : view.teams[0].members.includes(me) ? 0 : view.teams[1].members.includes(me) ? 1 : null;
  const guesser = (1 - view.bluffer) as 0 | 1;
  const B = view.teams[view.bluffer];
  const G = view.teams[guesser];
  const open = view.phase === 'reveal' || view.phase === 'over';
  const wrote = !!me && !!view.fakes?.some((f) => f.by === me);
  const canFake = view.phase === 'bluff' && !!me && myTeam === view.bluffer && !wrote;
  const canChoose = view.phase === 'guess' && !!me && myTeam === guesser;
  const who = mode === 'hotseat' && me ? `${name(me)}, ` : '';

  return (
    <div className={plain ? 'gm plain' : 'gm'}>
      <style href="arcade-gm-v1" precedence="default">
        {GM_CSS}
      </style>
      <div className="gm-wrap">
        <header className="gm-head">
          <h1 className="gm-title">Gobe-Mouches</h1>
          <div className="gm-chips">
            <span className="gm-chip">
              Tour <b>{view.round}</b>
            </span>
            <span className="gm-chip">
              Perdu à <b>{view.config.flies}</b> mouches
            </span>
          </div>
        </header>

        <div className="gm-teams">
          {view.teams.map((t, i) => (
            <section key={t.name} className={`gm-team t${i}${myTeam === i ? ' mine' : ''}${view.loser === i && open ? ' hit' : ''}`} aria-label={`Équipe ${t.name}`}>
              <div className="gm-team-top">
                <span className="gm-team-name">
                  {ICON[i]} {t.name}
                </span>
                <span className="gm-role">{i === view.bluffer ? 'bluffe' : 'devine'}</span>
              </div>
              <div className="gm-flies" aria-label={`${t.flies} mouche(s) avalée(s) sur ${view.config.flies}`}>
                {Array.from({ length: view.config.flies }, (_, k) => (
                  <span key={k} className={k < t.flies ? 'eaten' : ''}>
                    🪰
                  </span>
                ))}
              </div>
              <div className="gm-members">
                {t.members.map((id) => (
                  <span key={id} className={`gm-pl${view.phase === 'bluff' && view.fakes?.some((f) => f.by === id) ? ' done' : ''}`}>
                    {name(id)}
                    {id === viewer && mode === 'online' && <small>(toi)</small>}
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="gm-q">
          <div className="gm-kicker">Question insolite</div>
          <div className="gm-big">{view.question}</div>
          {view.answer && !open && (
            <p className="gm-secret">
              🤫 Vraie réponse (secret) : <b>{view.answer}</b>
            </p>
          )}
          {open && (
            <p className="gm-secret">
              Vraie réponse : <b>{view.answer}</b>
            </p>
          )}
        </div>

        {view.phase === 'bluff' && view.fakes && view.fakes.length > 0 && (
          <section className="gm-panel" aria-label="Mensonges de l’équipe">
            <div className="gm-kicker">Mensonges de ton équipe</div>
            {view.fakes.map((f) => (
              <div key={f.by} className="gm-fake">
                « {f.text} » <small>— {name(f.by)}</small>
              </div>
            ))}
          </section>
        )}

        {view.options.length > 0 && (
          <section className="gm-panel" aria-label="Réponses">
            <div className="gm-kicker">{open ? 'La vérité éclate' : `Les ${G.name} doivent trouver la vraie réponse`}</div>
            <div className="gm-opts">
              {view.options.map((o, i) => {
                const chosen = view.chosen === i;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`gm-opt${sel === i || chosen ? ' sel' : ''}${o.truth ? ' truth' : ''}${open && o.truth === false ? ' lie' : ''}`}
                    aria-pressed={sel === i}
                    disabled={!canChoose}
                    onClick={() => setSel(i)}
                  >
                    <span className="gm-letter">{LETTER[i]}</span>
                    <span className="gm-text">{o.text}</span>
                    {(open || o.truth !== undefined) && (
                      <small className="gm-meta">
                        {o.truth ? 'La vraie !' : o.by ? `Mensonge de ${name(o.by)}` : ''}
                        {chosen && ` · choisie par ${name(view.chosenBy)}`}
                      </small>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="gm-act" role="region" aria-label="Action">
          {canFake && (
            <form
              className="gm-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) send({ type: 'fake', text: text.trim() });
              }}
            >
              <p>
                {who}invente une fausse réponse crédible<small>Les {G.name} devront la distinguer de la vraie.</small>
              </p>
              <input className="gm-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ton mensonge" placeholder="Ton mensonge" maxLength={80} autoComplete="off" />
              <button className="gm-btn" disabled={busy || !text.trim()}>
                Valider
              </button>
            </form>
          )}
          {view.phase === 'bluff' && !canFake && (
            <p>
              Les {B.name} inventent leurs mensonges…<small>{view.fakesCount} / 2 prêts</small>
            </p>
          )}
          {canChoose && (
            <>
              <p>
                {mode === 'hotseat' ? `${G.name}, ` : ''}discutez, puis choisissez la vraie<small>Une seule réponse pour toute l’équipe !</small>
              </p>
              <button type="button" className="gm-btn" disabled={busy || sel === null} onClick={() => sel !== null && send({ type: 'choose', option: sel })}>
                C’est notre réponse !
              </button>
            </>
          )}
          {view.phase === 'guess' && !canChoose && (
            <p>
              Les {G.name} débattent…<small>Gardez votre plus beau visage de joueur de poker.</small>
            </p>
          )}
          {open && view.loser !== null && (
            <>
              <p>
                {view.loser === guesser ? `Bernés ! Les ${G.name} gobent une mouche 🪰` : `Démasqués ! Les ${B.name} gobent une mouche 🪰`}
                <small>{view.phase === 'over' ? 'Fin de la partie.' : 'Les rôles s’inversent au prochain tour.'}</small>
              </p>
              {view.phase === 'reveal' && actingAs && (
                <button type="button" className="gm-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                  Tour suivant
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
