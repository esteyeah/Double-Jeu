/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const CHAIN_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;600;700&display=swap');
.ch2{--bg:#151a28;--panel:rgba(29,35,54,.9);--panel2:rgba(38,46,70,.95);--line:rgba(246,239,223,.16);--fg:#f6efdf;--muted:#a9b0c6;--accent:#f4b860;--ink:#241500;--key:#9fb7ff;position:relative;min-height:100dvh;color:var(--fg);font-family:'Inter',system-ui,sans-serif;font-size:15px;line-height:1.45;background:linear-gradient(180deg,#171c2c,#10131f);overflow:hidden;overflow:clip;isolation:isolate}
.ch2.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.ch2 *{box-sizing:border-box}
.ch2-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.ch2.plain .ch2-wrap{padding:0 0 4rem}
.ch2-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.ch2-title{font-family:'Caveat',cursive;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.ch2.plain .ch2-title{display:none}
.ch2-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.ch2-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.ch2-chip b{color:var(--fg)}
.ch2-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.ch2-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.ch2-pl small{font-weight:500;color:var(--muted)}
.ch2-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.ch2-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.ch2-pl.out{opacity:.45;text-decoration:line-through}
.ch2-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.ch2-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.ch2-muted{color:var(--muted);font-size:14px}
.ch2-big{font-family:'Caveat',cursive;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.ch2.plain .ch2-big{font-family:inherit;font-weight:800}
.ch2-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ch2-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.ch2-btn:disabled{opacity:.45;cursor:default}
.ch2-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.ch2-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.ch2-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.ch2-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.ch2-act p{margin:0;flex:1 1 220px;font-weight:600}
.ch2-act p small{display:block;font-weight:400;color:var(--muted)}
.ch2-err{color:#ff6a5f;font-size:13px;width:100%}
.P::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(50% 35% at 50% 0%,rgba(244,184,96,.16),transparent 70%),radial-gradient(40% 40% at 0% 100%,rgba(159,183,255,.12),transparent 70%)}
.ch2.plain::before{display:none}
.ch2-title{font-size:2.5rem;font-weight:700}
.ch2-sheet{position:relative;padding:22px 22px 18px;border-radius:6px 22px 22px 6px;background:#f6efdf;color:#2b2418;box-shadow:0 20px 50px rgba(0,0,0,.4);margin-bottom:14px;background-image:repeating-linear-gradient(180deg,transparent 0 31px,rgba(80,110,170,.18) 31px 32px)}
.ch2.plain .ch2-sheet{background:var(--panel2);color:var(--fg);background-image:none;box-shadow:none;border:1px solid var(--line);border-radius:18px}
.ch2-sheet .lbl{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#a0712a}
.ch2.plain .ch2-sheet .lbl{color:var(--accent)}
.ch2-hand{font-family:'Caveat',cursive;font-size:1.7rem;line-height:1.25}
.ch2.plain .ch2-hand{font-family:inherit;font-size:1.1rem}
.ch2-fold{color:#8b7c63;font-size:13px;margin-top:6px}
.ch2-area{width:100%;min-height:96px;resize:vertical;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;font-size:1.05rem;padding:12px 14px}
.ch2-area:focus{outline:2px solid var(--accent)}
.ch2-story{margin-bottom:14px}
.ch2-story h3{margin:0 0 8px;font-family:'Caveat',cursive;font-size:1.9rem;color:#a0712a}
.ch2.plain .ch2-story h3{font-family:inherit;font-size:1.1rem;color:var(--accent)}
.ch2-line{display:block;width:100%;text-align:left;padding:6px 10px;margin:2px -10px;border-radius:10px;border:2px solid transparent;background:none;font:inherit;color:inherit;cursor:default}
.ch2-line.vote{cursor:pointer}
.ch2-line.vote:hover{background:rgba(160,113,42,.1)}
.ch2-line.sel{border-color:#a0712a;background:rgba(244,184,96,.2)}
.ch2-line.mine{opacity:.6}
.ch2-line .by{font-family:'Inter',system-ui,sans-serif;font-size:12px;color:#8b7c63;margin-left:6px}
.ch2.plain .ch2-line .by{color:var(--muted)}
.ch2-line .v{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;color:#b5371f}
.ch2-progress{display:flex;gap:4px}
.ch2-progress span{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.12)}
.ch2-progress span.on{background:var(--accent)}
`;
