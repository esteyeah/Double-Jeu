'use client';

import { useEffect, useState } from 'react';
import { fetchMyStats, type ApiMyStats } from '@/lib/api';
import { ErrorNote, Panel } from '../ui/kit';

/** Bilan du compte, jeu par jeu (parties en ligne entre humains). */
export function MyStats() {
  const [games, setGames] = useState<ApiMyStats[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void fetchMyStats().then((res) => (res.ok ? setGames(res.games) : setError(res.error)));
  }, []);
  return (
    <Panel>
      <h2 className="font-semibold">Mes statistiques</h2>
      <ErrorNote>{error}</ErrorNote>
      {games?.length === 0 && (
        <p className="mt-2 text-sm text-muted">Aucune partie comptée pour l’instant. Joue en ligne avec des amis en restant connecté.</p>
      )}
      <ul className="mt-3 flex flex-col gap-2">
        {games?.map((g) => (
          <li key={g.id} className="rounded-xl border border-line px-3 py-2.5 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{g.name}</span>
              <span className="font-bold tabular-nums">
                {g.wins} victoire{g.wins > 1 ? 's' : ''} / {g.games}
              </span>
            </div>
            <div className="mt-0.5 text-xs text-muted">
              Série en cours : {g.streak} · meilleure série : {g.best}
              {g.draws > 0 && ` · ${g.draws} nulle${g.draws > 1 ? 's' : ''}`}
            </div>
            {g.feat && (
              <div className="mt-1 text-xs text-muted">
                Mission la plus réussie : « {g.feat.label} » ({g.feat.count} fois)
              </div>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
