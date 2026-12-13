'use client';

import type { ComponentProps } from 'react';
import { Table } from './Board';

/** Version sans ambiance : le même plateau, aux couleurs simples du site. */
export default function Classic(props: Omit<ComponentProps<typeof Table>, 'plain'>) {
  return <Table {...props} plain />;
}
