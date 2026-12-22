'use client';

import { createContext, useContext, type ReactNode } from 'react';

/** Ce que le salon en ligne met à disposition des plateaux (vide en mode local). */
export interface Salon {
  /** Heure du serveur moins heure de l'appareil, en ms (pour les pendules). */
  offset: number;
  /** Dernière réaction de chaque joueur (elle disparaît au bout de quelques secondes). */
  reactions: Record<string, { key: number; emoji: string }>;
  /** Parties gagnées dans ce salon, par joueur (jeu en cours). */
  wins: Record<string, number>;
}

const SalonContext = createContext<Salon>({ offset: 0, reactions: {}, wins: {} });

export function SalonProvider({ value, children }: { value: Salon; children: ReactNode }) {
  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export const useSalon = () => useContext(SalonContext);
