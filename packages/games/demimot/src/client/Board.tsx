'use client';

import { useEffect, useState } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { MY_WORDS, TRIES, type DmMove, type DmView, type TeamIx } from '../shared';
import { DM_CSS } from './theme';

export { skin } from './skin';

type Props = BoardProps<DmView, DmMove>;

export default function DemiMotBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

const ICON = ['☀️', '🌙'];

function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setText('');
    setBusy(false);
  }, [view.phase, view.round, actingAs]);
  const send = (m: DmMove, keep = false) => {
    if (!keep) setBusy(true);
    sendMove(m);
    setTimeout(() => setBusy(false), 900);
  };

  const me = actingAs ?? viewer;
  const myTeam: TeamIx | null = me === null ? null : view.teams[0].members.includes(me) ? 0 : view.teams[1].members.includes(me) ? 1 : null;
  const amGiver = me !== null && view.teams.some((t) => t.giver === me);
  const racing = view.phase === 'race';
  const now = useNow(racing);
  const grace = view.graceUntil ? Math.max(0, Math.ceil((view.graceUntil - now) / 1000)) : null;
  const limit = view.limitAt && !view.graceUntil ? Math.max(0, Math.ceil((view.limitAt - now) / 1000)) : null;
  const oral = view.config.play === 'oral' || mode === 'hotseat';
  const open = view.phase === 'reveal' || view.phase === 'over';
  const canGiverAct = racing && !!actingAs && amGiver;
  const myAlive = myTeam !== null && view.teams[myTeam].found === null && view.teams[myTeam].tries < TRIES;

  return (
    <div className={plain ? 'dm plain' : 'dm'}>
      <style href="arcade-dm-v1" precedence="default">
        {DM_CSS}
      </style>
      <div className="dm-wrap">
        <header className="dm-head">
          <h1 className="dm-title">À Demi-Mot</h1>
          <div className="dm-chips">
            {view.round > 0 && (
              <span className="dm-chip">
                Mot <b>{view.round}</b>
              </span>
            )}
            <span className="dm-chip">
              Objectif <b>{view.config.target}</b> pts
            </span>
            <span className="dm-chip">{oral ? 'À voix haute' : 'Par écrit'}</span>
          </div>
        </header>

        <div className="dm-teams">
          {view.teams.map((t, i) => {
            const out = t.found === null && t.tries >= TRIES;
            return (
              <section key={t.name} className={`dm-team t${i}${myTeam === i ? ' mine' : ''}${t.found ? ' found' : ''}${out ? ' out' : ''}`} aria-label={`Équipe ${t.name}`}>
                <div className="dm-team-top">
                  <span className="dm-team-name">
                    {ICON[i]} {t.name}
                  </span>
                  <span className="dm-score">{t.score}</span>
                </div>
                <div className="dm-members">
                  {t.members.map((id) => (
                    <span key={id} className={`dm-pl${id === t.giver ? ' on' : ''}${view.phase === 'words' && view.wordsDone.includes(id) ? ' done' : ''}${view.phase === 'peek' && view.ready.includes(id) ? ' done' : ''}`}>
                      {name(id)}
                      {id === t.giver && view.phase !== 'words' && <small>donne</small>}
                      {id === viewer && mode === 'online' && <small>(toi)</small>}
                    </span>
                  ))}
                </div>
                {(racing || open) && (
                  <div className="dm-status">
                    <span className="dm-tries" aria-label={`${TRIES - t.tries} essai(s) restant(s)`}>
                      {Array.from({ length: TRIES }, (_, k) => (
                        <i key={k} className={k < t.tries ? 'used' : ''} />
                      ))}
                    </span>
                    {t.found ? <b className="dm-badge ok">{t.found === 1 ? 'Trouvé en 1er !' : 'Rattrapé !'}</b> : out ? <b className="dm-badge ko">Plus d’essai</b> : null}
                    {open && view.last && <b className="dm-gain">+{view.last.gains[i]}</b>}
                  </div>
                )}
                {t.clues && t.clues.length > 0 && (
                  <div className="dm-log">
                    <span className="dm-muted">Indices :</span> {t.clues.map((c, k) => <b key={k} className="dm-tag">{c}</b>)}
                  </div>
                )}
                {t.guesses && t.guesses.length > 0 && (
                  <div className="dm-log">
                    <span className="dm-muted">Réponses :</span>{' '}
                    {t.guesses.map((g, k) => (
                      <b key={k} className={`dm-tag ${g.ok ? 'ok' : 'ko'}`}>
                        {g.text}
                      </b>
                    ))}
                  </div>
                )}
                {canGiverAct && oral && t.found === null && !out && (
                  <div className="dm-mark">
                    <button type="button" className="dm-btn ok" disabled={busy} onClick={() => send({ type: 'mark', team: i as TeamIx, ok: true })}>
                      ✓ Trouvé
                    </button>
                    <button type="button" className="dm-btn ghost" onClick={() => send({ type: 'mark', team: i as TeamIx, ok: false }, true)}>
                      ✗ Raté
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {view.phase !== 'words' && (
          <div className={`dm-card${view.word ? '' : ' secret'}${open ? ' open' : ''}`}>
            <div className="dm-kicker">{open ? 'Le mot était' : view.word ? (amGiver ? 'Fais deviner' : 'Mot secret') : 'Mot secret'}</div>
            <div className="dm-big">{view.word ?? '?'}</div>
            {!view.word && !open && (
              <p className="dm-muted">
                {view.phase === 'peek'
                  ? `${name(view.teams[0].giver)} et ${name(view.teams[1].giver)} découvrent le mot…`
                  : oral
                    ? 'Écoute ton donneur et crie ta réponse ! 3 essais par équipe.'
                    : 'Lis les indices de ton donneur et tape ta réponse. 3 essais par équipe.'}
              </p>
            )}
            {racing && grace !== null && (
              <div className="dm-grace" role="timer">
                Rattrapage : <b>{grace}</b> s
              </div>
            )}
            {racing && limit !== null && <div className="dm-limit">⏱ {limit} s</div>}
            {open && view.last && (
              <p className="dm-verdict">
                {view.last.skipped
                  ? 'Mot passé : personne ne marque.'
                  : view.last.timeout
                    ? 'Temps écoulé : personne n’a trouvé.'
                    : view.last.order.length === 0
                      ? 'Personne n’a trouvé…'
                      : view.last.order.length === 2
                        ? `${view.teams[view.last.order[0]!].name} a trouvé en premier, mais ${view.teams[view.last.order[1]!].name} a rattrapé : +${view.last.gains[view.last.order[0]!]} seulement.`
                        : `${view.teams[view.last.order[0]!].name} trouve seule : +${view.last.gains[view.last.order[0]!]} !`}
              </p>
            )}
          </div>
        )}

        <div className="dm-act" role="region" aria-label="Action">
          {view.phase === 'words' &&
            (actingAs && !view.wordsDone.includes(actingAs) ? (
              <form
                className="dm-row"
                style={{ width: '100%' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const words = text
                    .split(/\n|,|;/)
                    .map((w) => w.trim())
                    .filter((w) => w.length >= 2)
                    .slice(0, MY_WORDS);
                  send({ type: 'words', words });
                }}
              >
                <p>
                  {mode === 'hotseat' ? `${name(actingAs)}, ` : ''}glisse jusqu’à {MY_WORDS} mots ou expressions dans la pioche
                  <small>Un par ligne. Personne ne les verra avant de devoir les faire deviner (et tu ne devras jamais deviner les tiens).</small>
                </p>
                <textarea className="dm-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} aria-label="Mes mots" placeholder={'raclette\nposer un lapin\n…'} />
                <button className="dm-btn" disabled={busy}>
                  {text.trim() ? 'Ajouter mes mots' : 'Je n’en ajoute pas'}
                </button>
              </form>
            ) : (
              <p>
                Chacun ajoute ses mots…<small>{view.wordsDone.length} / {view.players.length} prêts</small>
              </p>
            ))}

          {view.phase === 'peek' &&
            (actingAs && amGiver && !view.ready.includes(actingAs) ? (
              <>
                <p>
                  {name(actingAs)}, mémorise le mot !<small>La course démarre quand les deux donneurs sont prêts.</small>
                </p>
                <button type="button" className="dm-btn" disabled={busy} onClick={() => send({ type: 'ready' })}>
                  C’est parti !
                </button>
              </>
            ) : (
              <p>
                Les donneurs se préparent…<small>{view.ready.length} / 2 prêts</small>
              </p>
            ))}

          {racing && !oral && actingAs && amGiver && myAlive && (
            <form
              className="dm-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) {
                  send({ type: 'clue', text: text.trim() }, true);
                  setText('');
                }
              }}
            >
              <input className="dm-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ton indice" placeholder="Un indice (sans le mot !)" maxLength={30} autoComplete="off" />
              <button className="dm-btn">Envoyer l’indice</button>
            </form>
          )}
          {racing && !oral && actingAs && !amGiver && myAlive && (
            <form
              className="dm-row"
              style={{ width: '100%' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) {
                  send({ type: 'guess', text: text.trim() }, true);
                  setText('');
                }
              }}
            >
              <input className="dm-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ta réponse" placeholder="Ta réponse" maxLength={60} autoComplete="off" />
              <button className="dm-btn">Proposer</button>
            </form>
          )}
          {racing && oral && !canGiverAct && (
            <p>
              C’est la course !<small>Les donneurs valident les réponses de leur équipe.</small>
            </p>
          )}
          {racing && oral && canGiverAct && (
            <p>
              Donneurs : validez chaque réponse<small>« Trouvé » ou « Raté » sur la carte de l’équipe. 3 essais chacune.</small>
            </p>
          )}
          {racing && !oral && actingAs && !myAlive && (
            <p>
              Ton équipe a fini pour ce mot.<small>On attend l’autre équipe…</small>
            </p>
          )}
          {canGiverAct && view.teams.every((t) => t.found === null) && (
            <button type="button" className="dm-btn ghost" onClick={() => window.confirm('Passer ce mot ? Personne ne marquera.') && send({ type: 'skip' })}>
              Passer le mot
            </button>
          )}

          {view.phase === 'reveal' && (
            <>
              <p>
                {view.teams[0].name} {view.teams[0].score} – {view.teams[1].score} {view.teams[1].name}
                <small>Les donneurs changent pour le prochain mot.</small>
              </p>
              {actingAs && (
                <button type="button" className="dm-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                  Mot suivant
                </button>
              )}
            </>
          )}
          {view.phase === 'over' && view.winner !== null && (
            <p>
              {ICON[view.winner]} L’équipe {view.teams[view.winner].name} l’emporte !
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
