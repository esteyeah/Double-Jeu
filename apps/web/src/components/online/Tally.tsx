import type { RoomState } from '@arcade/protocol';

/** Score du salon depuis son ouverture (« Camille 3 · Zoé 2 · 1 nulle »). Rien avant la première partie. */
export function Tally({ room, className = '' }: { room: RoomState; className?: string }) {
  const { games, draws, wins } = room.tally;
  if (games === 0) return null;
  const rows = room.seats.map((s) => ({ id: s.id, name: s.name, n: wins[s.id] ?? 0 })).sort((a, b) => b.n - a.n);
  return (
    <div className={`text-sm ${className}`}>
      <div className="mb-1 opacity-75">
        Score du salon ({games} partie{games > 1 ? 's' : ''})
      </div>
      <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
        {rows.map((r) => (
          <span key={r.id}>
            {r.name} <b className="text-lg tabular-nums">{r.n}</b>
          </span>
        ))}
        {draws > 0 && (
          <span className="opacity-75">
            {draws} nulle{draws > 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}
