import type { MapData, MapId } from '../shared';
import { MAP as europe } from './europe';
import { MAP as france } from './france';
import { MAP as sud } from './sud';
import { MAP as rap } from './rap';
import { MAP as pop } from './pop';

export const MAPS: Record<MapId, MapData> = { europe, france, sud, rap, pop };
