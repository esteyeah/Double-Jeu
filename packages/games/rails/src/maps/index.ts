import type { MapData, MapId } from '../shared';
import { MAP as europe } from './europe';
import { MAP as france } from './france';
import { MAP as sud } from './sud';
import { MAP as rap } from './rap';
import { MAP as pop } from './pop';
import { MAP as jeux } from './jeux';
import { MAP as legendes } from './legendes';

export const MAPS: Record<MapId, MapData> = { europe, france, sud, rap, pop, jeux, legendes };
