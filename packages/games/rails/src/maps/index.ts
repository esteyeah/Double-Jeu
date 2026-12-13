import type { MapData, MapId } from '../shared';
import { MAP as europe } from './europe';
import { MAP as france } from './france';
import { MAP as sud } from './sud';

export const MAPS: Record<MapId, MapData> = { europe, france, sud };
