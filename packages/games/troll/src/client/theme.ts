/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const TROLL_CSS = `
.tr{--bg:#0d0f16;--panel:rgba(22,26,38,.92);--panel2:rgba(32,37,54,.95);--line:rgba(220,228,255,.14);--fg:#eef1fa;--muted:#9aa3b8;--accent:#7cf0c8;--red:#e5303a;--ink:#06110d;position:relative;min-height:100dvh;color:var(--fg);font-family:system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(circle at 20% 0%,#1d2440,transparent 60%),linear-gradient(180deg,#0f1220,#090a10);overflow:hidden;overflow:clip;isolation:isolate}
.tr.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);min-height:0;background:none;overflow:visible}
.tr *{box-sizing:border-box}
.tr-wrap{max-width:900px;margin:0 auto;padding:4.4rem 14px 6rem}
.tr.plain .tr-wrap{padding:0 0 4rem}
.tr-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.tr-title{font-size:1.9rem;font-weight:900;letter-spacing:.02em;margin:0;color:var(--accent);text-shadow:0 0 18px rgba(124,240,200,.35)}
.tr.plain .tr-title{display:none}
.tr-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.tr-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.tr-chip b{color:var(--fg)}
.tr-panel{border:1px solid var(--line);background:var(--panel);border-radius:20px;padding:16px;margin-bottom:14px}
.tr-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:8px}
.tr-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.tr-pl{font-size:13px;padding:5px 11px;border-radius:99px;border:1px solid var(--line);background:var(--panel2)}
.tr-pl.done{border-color:var(--accent)}
.tr-pl small{opacity:.6;margin-left:4px}
.tr-pl b{margin-left:6px;color:var(--accent)}
.tr-cardzone{display:grid;place-items:center;padding:10px 0 4px}
.tr-card{width:min(220px,62vw);aspect-ratio:5/7;border-radius:18px;border:none;padding:0;cursor:pointer;perspective:900px;background:none}
.tr-card-in{position:relative;width:100%;height:100%;transition:transform .55s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d}
.tr-card.flip .tr-card-in{transform:rotateY(180deg)}
.tr-face{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-shadow:0 18px 40px rgba(0,0,0,.5);text-align:center;padding:14px}
.tr-back{background:repeating-linear-gradient(45deg,#1b2034 0 10px,#22283f 10px 20px);border:3px solid #39405c;color:#9aa3b8;font-weight:700}
.tr-back .big{font-size:46px}
.tr-front{transform:rotateY(180deg)}
.tr-front.troll{background:radial-gradient(circle at 50% 30%,#ff5a5a,#c4121c 60%,#6a0408);border:3px solid #ff9a9a;color:#fff}
.tr-front.normal{background:linear-gradient(180deg,#4a5568,#2d3748);border:3px solid #718096;color:#edf2f7}
.tr-front .ico{font-size:54px;line-height:1}
.tr-front .role{font-size:24px;font-weight:900;letter-spacing:.06em;text-transform:uppercase}
.tr-front small{font-size:12.5px;opacity:.9;line-height:1.35}
.tr-act{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;text-align:center}
.tr-act p{margin:0;width:100%}
.tr-act p small{display:block;color:var(--muted);margin-top:4px}
.tr-btn{border:none;border-radius:14px;padding:12px 20px;font-weight:800;font-size:15px;cursor:pointer;background:var(--accent);color:var(--ink)}
.tr-btn.alt{background:var(--panel2);color:var(--fg);border:1px solid var(--line)}
.tr-btn.red{background:var(--red);color:#fff}
.tr-btn:disabled{opacity:.45;cursor:default}
.tr-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:10px 0}
.tr-opt{padding:12px;border-radius:14px;border:2px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;font-weight:700;cursor:pointer}
.tr-opt.sel{border-color:var(--red);box-shadow:0 0 0 1px var(--red);background:rgba(229,48,58,.15)}
.tr-opt:disabled{opacity:.4;cursor:default}
.tr-rows{display:flex;flex-direction:column;gap:6px}
.tr-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:9px 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line)}
.tr-row.troll{border-color:var(--red);background:rgba(229,48,58,.12)}
.tr-row .who{font-weight:800}
.tr-row .tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:#4a5568;color:#fff}
.tr-row.troll .tag{background:var(--red)}
.tr-row .meta{font-size:12.5px;color:var(--muted)}
.tr-row .gain{margin-left:auto;font-weight:800;color:var(--accent)}
.tr-banner{text-align:center;font-weight:800;font-size:18px;margin-bottom:10px}
`;
