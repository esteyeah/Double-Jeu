'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps, PlayerId } from '@arcade/game-sdk';
import { THEME_LABEL, songById } from '../songs';
import type { Card, VinylMove, VinylView, ViewPlayer } from '../shared';
import { VINYL_CSS, decadeColor } from './theme';

export { skin } from './skin';

type Props = BoardProps<VinylView, VinylMove>;
// Remplacé à la compilation par Next (variable publique) ; absent des types du paquet.
declare const process: { env: Record<string, string | undefined> };

/** Adresse du serveur (même logique que le site : même origine en production). */
function serverBase(): string {
  const configured = process.env.NEXT_PUBLIC_SERVER_URL;
  if (configured === 'same-origin') return '';
  if (configured) return configured;
  if (typeof window === 'undefined') return '';
  return `${window.location.protocol}//${window.location.hostname}:4000`;
}

export default function VinylBoard(props: Props) {
  return <Table {...props} plain={false} />;
}

/** Plateau de Platine. `plain` : version simple, aux couleurs du site (ambiance coupée). */
export function Table({ view, viewer, actingAs, mode, sendMove, plain }: Props & { plain: boolean }) {
  const name = (id: PlayerId | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const placer = view.players.find((p) => p.id === view.active)!;
  const cur = view.current;
  const last = view.last;

  const canPlace = view.phase === 'place' && actingAs === view.active;
  const canChallenge = view.phase === 'challenge' && !!actingAs && !!cur?.waiting.includes(actingAs);
  const canNext = view.phase === 'reveal' && actingAs === view.active;
  const picking = canPlace || canChallenge;

  // Frise affichée : celle du joueur actif pendant qu'on place / conteste, sinon au choix.
  const [focus, setFocus] = useState<PlayerId>(view.active);
  // À la révélation, on montre la frise de celui qui a remporté la carte.
  const revealTo = view.phase === 'reveal' || view.phase === 'over' ? (last?.winner ?? null) : null;
  useEffect(() => setFocus(revealTo ?? view.active), [view.active, view.turn, revealTo]);
  const shown = picking || view.phase === 'challenge' ? placer : (view.players.find((p) => p.id === focus) ?? placer);

  const [slot, setSlot] = useState<number | null>(null);
  const [year, setYear] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setSlot(null);
    setYear('');
    setBusy(false);
  }, [view.phase, view.turn, cur?.clip, actingAs]);

  const send = (m: VinylMove) => {
    setBusy(true);
    sendMove(m);
    // En ligne, la réponse arrive avec la nouvelle vue ; on débloque au cas où le coup serait refusé.
    setTimeout(() => setBusy(false), 1500);
  };

  const target = view.config.target;
  const tokensOn = view.config.tokens > 0;
  const me = view.players.find((p) => p.id === (actingAs ?? viewer));

  return (
    <div className={plain ? 'vy plain' : 'vy'}>
      <style href="arcade-vinyl-v1" precedence="default">
        {VINYL_CSS}
      </style>
      <div className="vy-wrap">
        <header className="vy-head">
          <div className="vy-logo">
            <MiniDisc /> <b>Platine</b>
          </div>
          <div className="vy-chips">
            <span className="vy-chip">{view.config.themes.map((t) => THEME_LABEL[t].label).join(' · ')}</span>
            <span className="vy-chip">
              Objectif <strong>{target} cartes</strong>
            </span>
            <span className="vy-chip">
              Pioche <strong>{view.deckLeft}</strong>
            </span>
          </div>
        </header>

        <nav className="vy-players" aria-label="Joueurs">
          {view.players.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`vy-pl${p.id === view.active && view.phase !== 'over' ? ' is-active' : ''}${p.id === shown.id ? ' is-focus' : ''}`}
              onClick={() => setFocus(p.id)}
              aria-pressed={p.id === shown.id}
            >
              <span className="vy-pl-name">
                {p.name}
                {p.id === viewer && mode === 'online' && <i>toi</i>}
                {view.winners.includes(p.id) && <i>gagne</i>}
              </span>
              <span className="vy-pl-bar" aria-label={`${p.line.length} cartes sur ${target}`}>
                {Array.from({ length: target }, (_, i) => (
                  <span key={i} className={i < p.line.length ? 'on' : ''} />
                ))}
              </span>
              <span className="vy-pl-meta">
                {p.line.length} / {target}
                {tokensOn && (
                  <>
                    {' · '}
                    {p.tokens} jeton{p.tokens > 1 ? 's' : ''}
                  </>
                )}
              </span>
            </button>
          ))}
        </nav>

        <div className="vy-main">
          <section className="vy-panel vy-deck" aria-label="Platine">
            <Deck view={view} name={name} />
          </section>

          <section className="vy-panel" aria-label={`Frise de ${shown.name}`}>
            <div className="vy-line-head">
              <h2>Frise de {shown.name}</h2>
              <span className="vy-hint">
                {picking ? 'Touche un « + » pour choisir l’emplacement.' : 'Du plus ancien au plus récent.'}
              </span>
            </div>
            <Line
              player={shown}
              view={view}
              picking={picking}
              selected={slot}
              onPick={setSlot}
              name={name}
              highlight={view.phase === 'reveal' || view.phase === 'over' ? (last?.card.id ?? null) : null}
            />
          </section>
        </div>

        <div className="vy-act" role="region" aria-label="Action">
          {canPlace && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(actingAs)}, ` : ''}place ce titre sur ta frise.
                <small>
                  {slot === null ? 'Choisis un emplacement.' : describeSlot(placer.line, slot)}
                  {tokensOn && ' Annonce aussi l’année : exacte, elle te rapporte un jeton.'}
                </small>
              </p>
              {tokensOn && (
                <input
                  className="vy-year-in"
                  inputMode="numeric"
                  placeholder="Année ?"
                  aria-label="Année annoncée (facultatif)"
                  value={year}
                  maxLength={4}
                  onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
                />
              )}
              {tokensOn && (
                <button
                  type="button"
                  className="vy-btn ghost"
                  disabled={busy || placer.tokens < 1 || view.deckLeft < 1}
                  onClick={() => send({ type: 'swap' })}
                  title="Dépense un jeton pour passer ce titre"
                >
                  Changer de titre (1 jeton)
                </button>
              )}
              <button
                type="button"
                className="vy-btn"
                disabled={busy || slot === null}
                onClick={() => {
                  const y = Number(year);
                  send({ type: 'place', slot: slot!, year: year.length === 4 && y >= 1900 && y <= 2100 ? y : null });
                }}
              >
                Placer ici
              </button>
            </>
          )}

          {canChallenge && (
            <>
              <p>
                {mode === 'hotseat' ? `${name(actingAs)} : ` : ''}
                {placer.name} s’est trompé ? Conteste en choisissant un autre emplacement de sa frise.
                <small>
                  Il te reste {me?.tokens ?? 0} jeton{(me?.tokens ?? 0) > 1 ? 's' : ''}. Contester en coûte un ; si tu as raison, la carte est pour toi.
                </small>
              </p>
              <button type="button" className="vy-btn ghost" disabled={busy} onClick={() => send({ type: 'pass' })}>
                Je laisse passer
              </button>
              <button type="button" className="vy-btn" disabled={busy || slot === null} onClick={() => send({ type: 'challenge', slot: slot! })}>
                Contester ici (1 jeton)
              </button>
            </>
          )}

          {canNext && (
            <>
              <p>{outcomeText(view, name)}</p>
              <button type="button" className="vy-btn" disabled={busy} onClick={() => send({ type: 'next' })}>
                Titre suivant
              </button>
            </>
          )}

          {!canPlace && !canChallenge && !canNext && <p>{waitingText(view, name)}</p>}
        </div>
      </div>
    </div>
  );
}

function describeSlot(line: Card[], slot: number): string {
  if (!line.length) return 'Premier titre de ta frise.';
  if (slot === 0) return `Avant ${line[0]!.year}.`;
  if (slot === line.length) return `Après ${line[line.length - 1]!.year}.`;
  return `Entre ${line[slot - 1]!.year} et ${line[slot]!.year}.`;
}

function outcomeText(view: VinylView, name: (id: PlayerId | null) => string): string {
  const l = view.last;
  if (!l) return '';
  const who = name(l.placer);
  let t: string;
  if (l.placedOk) t = `Bien placé : ${who} garde la carte.`;
  else if (l.winner) t = `Raté pour ${who}… ${name(l.winner)} avait vu juste et rafle la carte !`;
  else t = `Raté pour ${who} : la carte est défaussée.`;
  if (l.exact) t += ` Année exacte : +1 jeton.`;
  return t;
}

function waitingText(view: VinylView, name: (id: PlayerId | null) => string): string {
  const who = name(view.active);
  switch (view.phase) {
    case 'place':
      return `${who} écoute et place le titre sur sa frise…`;
    case 'challenge': {
      const w = view.current?.waiting ?? [];
      return w.length ? `${w.map(name).join(', ')} peu${w.length > 1 ? 'vent' : 't'} contester le placement de ${who}…` : '…';
    }
    case 'reveal':
      return `${outcomeText(view, name)} ${who} passe au titre suivant.`;
    case 'over':
      return view.winners.length === 1 ? `${name(view.winners[0]!)} remporte la partie !` : `Égalité : ${view.winners.map(name).join(' et ')}.`;
  }
}

/** La platine : l'extrait à écouter, puis la révélation. */
function Deck({ view, name }: { view: VinylView; name: (id: PlayerId | null) => string }) {
  const cur = view.current;
  const last = view.last;
  const revealed = view.phase === 'reveal' || view.phase === 'over';
  const clip = cur?.clip ?? (revealed ? last?.card.id : undefined) ?? null;
  const player = useClip(clip);

  return (
    <>
      <div className="vy-kicker">
        {revealed && last ? 'Révélation' : view.phase === 'challenge' ? 'Contestations' : `Tour ${view.turn} · ${name(view.active)}`}
      </div>
      <div className={`vy-disc${player.state === 'playing' ? ' spin' : ''}`} aria-hidden="true">
        <div className="vy-label">
          {revealed && last ? (
            <span className="yr">{last.card.year}</span>
          ) : cur?.title ? (
            <span>
              ?<small>{cur.title}</small>
            </span>
          ) : (
            <span>?</span>
          )}
        </div>
      </div>

      {clip && (
        <button
          type="button"
          className="vy-play"
          onClick={player.toggle}
          disabled={player.state === 'loading' || player.state === 'error'}
        >
          {player.state === 'playing' ? '❚❚ Pause' : player.state === 'loading' ? 'Chargement…' : player.state === 'error' ? 'Extrait indisponible' : revealed ? '▶ Réécouter' : '▶ Écouter l’extrait'}
        </button>
      )}

      {!revealed && cur && (cur.title ? (
        <div className="vy-shown">
          {cur.title}
          <span>
            {cur.artist}
            {cur.film ? ` · ${cur.film}` : ''}
          </span>
        </div>
      ) : player.state === 'error' ? (
        <div className="vy-shown">
          <span>Pas d’extrait pour ce titre. Indice :</span>
          <Hint clip={cur.clip} />
        </div>
      ) : (
        <p className="vy-hint">Titre et artiste restent secrets jusqu’à la révélation. Chacun peut écouter sur son appareil.</p>
      ))}

      {revealed && last && (
        <div className="vy-reveal">
          <div className="vy-year">{last.card.year}</div>
          <div className="vy-shown">
            {last.card.title}
            <span>
              {last.card.artist}
              {last.card.film ? ` · ${last.card.film}` : ''}
            </span>
          </div>
          <div className={`vy-verdict ${last.winner ? 'ok' : 'bad'}`}>{outcomeText(view, name)}</div>
          {last.guess !== null && (
            <div className="vy-hint">
              {name(last.placer)} avait annoncé {last.guess}.
            </div>
          )}
        </div>
      )}
    </>
  );
}

/** Sans extrait audio, on affiche le titre pour que la partie continue. */
function Hint({ clip }: { clip: string }) {
  const t = songById(clip);
  return <>{t ? `${t.title} — ${t.artist}${t.film ? ` (${t.film})` : ''}` : '…'}</>;
}

type ClipState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

/** Lecteur de l'extrait (un seul à la fois, arrêté quand le titre change). */
function useClip(id: string | null) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<ClipState>('idle');

  useEffect(() => {
    setState('idle');
    return () => {
      audio.current?.pause();
      audio.current = null;
    };
  }, [id]);

  const toggle = () => {
    if (!id) return;
    let a = audio.current;
    if (!a) {
      a = new Audio(`${serverBase()}/api/clip/${encodeURIComponent(id)}`);
      a.preload = 'auto';
      a.addEventListener('playing', () => setState('playing'));
      a.addEventListener('pause', () => setState((s) => (s === 'error' ? s : 'paused')));
      a.addEventListener('ended', () => setState('paused'));
      a.addEventListener('waiting', () => setState('loading'));
      a.addEventListener('error', () => setState('error'));
      audio.current = a;
    }
    if (a.paused) {
      setState('loading');
      a.play().catch(() => setState((s) => (s === 'loading' ? 'error' : s)));
    } else a.pause();
  };
  return { state, toggle };
}

function Line({
  player,
  view,
  picking,
  selected,
  onPick,
  name,
  highlight,
}: {
  player: ViewPlayer;
  view: VinylView;
  picking: boolean;
  selected: number | null;
  onPick: (i: number) => void;
  name: (id: PlayerId | null) => string;
  highlight: string | null;
}) {
  const cur = view.current;
  const onActive = player.id === view.active && !!cur;
  const placed = onActive ? cur!.slot : null;
  const claims = onActive ? cur!.challenges : [];
  const lastOutcome = view.phase === 'reveal' ? view.last : null;

  const slotEl = (i: number) => {
    const claim = claims.find((c) => c.slot === i);
    if (placed === i) return <Mystery key={`m${i}`} label={name(view.active)} />;
    if (claim)
      return (
        <span key={`s${i}`} className="vy-slot taken" title={`Contesté par ${name(claim.by)}`}>
          <span className="who">{name(claim.by)}</span>
        </span>
      );
    if (picking && selected === i) return <Mystery key={`g${i}`} ghost label="ici ?" onClick={() => onPick(i)} />;
    if (picking)
      return (
        <button key={`s${i}`} type="button" className="vy-slot pick" aria-label={`Emplacement : ${describeSlot(player.line, i).toLowerCase()}`} onClick={() => onPick(i)} />
      );
    return <span key={`s${i}`} className="vy-slot" />;
  };

  if (!player.line.length) return <p className="vy-empty">Frise vide.</p>;
  return (
    <div className="vy-line">
      {player.line.map((c, i) => (
        <Fragment key={c.id}>
          {slotEl(i)}
          <CardView card={c} fresh={c.id === highlight && lastOutcome?.winner === player.id} />
        </Fragment>
      ))}
      {slotEl(player.line.length)}
    </div>
  );
}

function CardView({ card, fresh }: { card: Card; fresh: boolean }) {
  return (
    <div className={`vy-card${fresh ? ' is-new' : ''}`} style={{ '--dc': decadeColor(card.year) } as CSSProperties}>
      <span className="y">{card.year}</span>
      <span>
        <span className="t">{card.title}</span>
        <span className="a">
          {card.artist}
          {card.film ? ` · ${card.film}` : ''}
        </span>
      </span>
    </div>
  );
}

function Mystery({ label, ghost, onClick }: { label: string; ghost?: boolean; onClick?: () => void }) {
  const body = (
    <>
      <span className="q">?</span>
      <span className="a">{label}</span>
    </>
  );
  return onClick ? (
    <button type="button" className={`vy-card mystery${ghost ? ' ghost' : ''}`} onClick={onClick} style={{ margin: '0 4px', font: 'inherit', color: 'inherit', cursor: 'pointer' }}>
      {body}
    </button>
  ) : (
    <div className={`vy-card mystery${ghost ? ' ghost' : ''}`} style={{ margin: '0 4px' }}>
      {body}
    </div>
  );
}

function MiniDisc() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <defs>
        <linearGradient id="vy-g" x1="0" x2="1">
          <stop offset="0" stopColor="#ffb547" />
          <stop offset="1" stopColor="#ff4f9a" />
        </linearGradient>
      </defs>
      <circle cx="15" cy="15" r="14" fill="#141218" stroke="rgba(255,255,255,.15)" />
      <circle cx="15" cy="15" r="10" fill="none" stroke="rgba(255,255,255,.08)" />
      <circle cx="15" cy="15" r="5.5" fill="url(#vy-g)" />
      <circle cx="15" cy="15" r="1.3" fill="#141218" />
    </svg>
  );
}
