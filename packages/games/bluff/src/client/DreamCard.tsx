'use client';

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cardSvg } from '../art';

/** Une carte « rêve » : illustration originale n° `id` (SVG 200 × 280 généré à la demande). */
export const DreamCard = memo(function DreamCard({ id, label }: { id: number; label?: string }) {
  const html = useMemo(() => cardSvg(id), [id]);
  return <svg viewBox="0 0 200 280" className="fs-dream" role="img" aria-label={label ?? `Image ${id + 1}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/**
 * Carte agrandissable : une loupe dans le coin, un appui long sur la carte, ou la touche Z quand
 * la carte a le focus l'ouvrent en grand. Un clic n'importe où ou Échap la referme.
 */
export function Zoomable({ id, children }: { id: number; children: ReactNode }) {
  const [big, setBig] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swallow = useRef(false);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'z' || e.key === 'Z') setBig(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [big]);
  return (
    <div
      className="fs-zw"
      onPointerDown={() => {
        stop();
        timer.current = setTimeout(() => {
          swallow.current = true;
          setBig(true);
        }, 450);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (swallow.current) {
          swallow.current = false;
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          setBig(true);
        }
      }}
    >
      {children}
      <button type="button" className="fs-loupe" aria-label={`Agrandir l’image ${id + 1}`} title="Agrandir (Z ou appui long)" onClick={(e) => { e.stopPropagation(); setBig(true); }}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M15 15 L21 21 M7 10 H13 M10 7 V13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
      </button>
      {big && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Image ${id + 1} en grand`}
            onClick={() => setBig(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(6,4,12,.88)', display: 'grid', placeItems: 'center', padding: 12, cursor: 'zoom-out' }}
          >
            <svg viewBox="0 0 200 280" role="img" aria-label={`Image ${id + 1}`} style={{ height: 'min(94vh, calc((100vw - 24px) * 1.4))', width: 'auto', borderRadius: 18, boxShadow: '0 20px 60px rgba(0,0,0,.6)', background: '#111' }} dangerouslySetInnerHTML={{ __html: cardSvg(id) }} />
            <span style={{ position: 'fixed', bottom: 10, left: 0, right: 0, textAlign: 'center', color: '#ddd', font: '13px system-ui, sans-serif', opacity: 0.8 }}>Touche ou Échap pour fermer</span>
          </div>
        )}
    </div>
  );
}
