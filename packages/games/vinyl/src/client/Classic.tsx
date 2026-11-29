'use client';

import type { BoardProps } from '@arcade/game-sdk';
import type { VinylMove, VinylView } from '../shared';
import { Table } from './Board';

/** Platine sans ambiance : le même plateau, aux couleurs simples du site. */
export default function VinylClassic(props: BoardProps<VinylView, VinylMove>) {
  return <Table {...props} plain />;
}
