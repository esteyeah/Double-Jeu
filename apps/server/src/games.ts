import type { AnyGameModule } from '@arcade/game-sdk';
import { cauldron } from '@arcade/cauldron';
import { chess } from '@arcade/chess';
import { chess3 } from '@arcade/chess3';
import { compass } from '@arcade/compass';
import { court } from '@arcade/court';
import { cups } from '@arcade/cups';
import { expedition } from '@arcade/expedition';
import { interrogation } from '@arcade/interrogation';
import { plunder } from '@arcade/plunder';
import { reactor } from '@arcade/reactor';
import { throne } from '@arcade/throne';
import { echo } from '@arcade/echo';
import { traps } from '@arcade/traps';
import { doodle } from '@arcade/doodle';
import { chain } from '@arcade/chain';
import { troll } from '@arcade/troll';
import { demimot } from '@arcade/demimot';
import { bluff } from '@arcade/bluff';
import { gobe } from '@arcade/gobe';
import { vinyl } from '@arcade/vinyl';
import { rails } from '@arcade/rails';

/** Registre des moteurs côté serveur. Ajouter un jeu = une ligne ici. */
const registry: Record<string, AnyGameModule> = {
  [reactor.meta.id]: reactor,
  [interrogation.meta.id]: interrogation,
  [throne.meta.id]: throne,
  [plunder.meta.id]: plunder,
  [expedition.meta.id]: expedition,
  [court.meta.id]: court,
  [cauldron.meta.id]: cauldron,
  [cups.meta.id]: cups,
  [compass.meta.id]: compass,
  [chess.meta.id]: chess,
  [chess3.meta.id]: chess3,
  [vinyl.meta.id]: vinyl,
  [chain.meta.id]: chain,
  [troll.meta.id]: troll,
  [doodle.meta.id]: doodle,
  [traps.meta.id]: traps,
  [echo.meta.id]: echo,
  [demimot.meta.id]: demimot,
  [bluff.meta.id]: bluff,
  [gobe.meta.id]: gobe,
  [rails.meta.id]: rails,
};

export function getGame(id: string): AnyGameModule | undefined {
  return Object.hasOwn(registry, id) ? registry[id] : undefined;
}

export function listGames(): AnyGameModule[] {
  return Object.values(registry);
}

/** Jeux qui acceptent des mots ajoutés depuis le site, avec leur liste de base. */
export function wordBankGames(): Record<string, readonly string[]> {
  return Object.fromEntries(listGames().flatMap((g) => (g.wordBank ? [[g.meta.id, g.wordBank.base]] : [])));
}
