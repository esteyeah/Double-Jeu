'use client';

import { memo, useMemo } from 'react';
import { cardSvg } from '../art';

/** Une carte « rêve » : illustration originale n° `id` (SVG 200 × 280 généré à la demande). */
export const DreamCard = memo(function DreamCard({ id, label }: { id: number; label?: string }) {
  const html = useMemo(() => cardSvg(id), [id]);
  return <svg viewBox="0 0 200 280" className="fs-dream" role="img" aria-label={label ?? `Image ${id + 1}`} dangerouslySetInnerHTML={{ __html: html }} />;
});
