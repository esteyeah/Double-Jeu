/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const TRAPS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Nunito+Sans:wght@400;700;800&display=swap');
.tp{--bg:#140d08;--panel:rgba(34,23,15,.88);--panel2:rgba(46,32,21,.95);--line:rgba(242,193,78,.2);--fg:#f7ecd9;--muted:#c3ad8c;--accent:#f2c14e;--ink:#2a1a04;--key:#e5484d;position:relative;min-height:100dvh;color:var(--fg);font-family:'Nunito Sans',system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(80% 60% at 50% 120%,rgba(120,60,20,.35),transparent 70%),linear-gradient(180deg,#1c120b,#100a06);overflow:hidden;overflow:clip;isolation:isolate}
.tp.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.tp *{box-sizing:border-box}
.tp-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.tp.plain .tp-wrap{padding:0 0 4rem}
.tp-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.tp-title{font-family:'Cinzel',Georgia,serif;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.tp.plain .tp-title{display:none}
.tp-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.tp-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.tp-chip b{color:var(--fg)}
.tp-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.tp-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.tp-pl small{font-weight:500;color:var(--muted)}
.tp-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.tp-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.tp-pl.out{opacity:.45;text-decoration:line-through}
.tp-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.tp-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.tp-muted{color:var(--muted);font-size:14px}
.tp-big{font-family:'Cinzel',Georgia,serif;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.tp.plain .tp-big{font-family:inherit;font-weight:800}
.tp-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.tp-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.tp-btn:disabled{opacity:.45;cursor:default}
.tp-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.tp-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.tp-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.tp-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.tp-act p{margin:0;flex:1 1 220px;font-weight:600}
.tp-act p small{display:block;font-weight:400;color:var(--muted)}
.tp-err{color:#ff6a5f;font-size:13px;width:100%}
.P::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 12% 8%,rgba(255,170,60,.22),transparent 70%),radial-gradient(40% 30% at 88% 8%,rgba(255,170,60,.18),transparent 70%);animation:tp-torch 3.2s ease-in-out infinite alternate}
.tp.plain::before{display:none}
@keyframes tp-torch{to{opacity:.65}}
.tp-title{font-weight:700;letter-spacing:.02em}
.tp-seats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-bottom:14px}
.tp-seat{position:relative;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:20px;border:1px solid var(--line);background:var(--panel);font:inherit;color:inherit;text-align:left}
.tp-seat.turn{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent),0 10px 30px rgba(242,193,78,.18)}
.tp-seat.pick{cursor:pointer;animation:tp-glow 1.2s ease-in-out infinite}
@keyframes tp-glow{50%{box-shadow:0 0 0 3px var(--accent)}}
.tp-seat.dead{opacity:.45}
.tp-seat .nm{display:flex;justify-content:space-between;gap:6px;font-weight:700}
.tp-seat .nm small{font-weight:600;color:var(--muted)}
.tp-stars{color:var(--accent);letter-spacing:2px}
.tp-stack{display:flex;flex-direction:column-reverse;align-items:center;gap:3px;min-height:64px;justify-content:flex-start}
.tp-chest{width:64px;height:20px;border-radius:5px;background:linear-gradient(180deg,#8a5a2b,#5b3716);border:1px solid rgba(0,0,0,.4);box-shadow:inset 0 2px 0 rgba(255,255,255,.12);position:relative}
.tp-chest::after{content:'';position:absolute;left:50%;top:5px;width:8px;height:8px;margin-left:-4px;border-radius:2px;background:#d8b25a}
.tp-chest.gold{background:linear-gradient(180deg,#ffe28a,#d49a1f);animation:tp-pop .35s ease}
.tp-chest.trap{background:linear-gradient(180deg,#ff7a6b,#9e1c1c);animation:tp-pop .35s ease}
.tp-chest.gold::after,.tp-chest.trap::after{display:none}
.tp-chest.gold::before{content:'or';position:absolute;inset:0;display:grid;place-items:center;font-size:11px;font-weight:800;color:#5a3a00}
.tp-chest.trap::before{content:'☠';position:absolute;inset:0;display:grid;place-items:center;font-size:13px;color:#fff}
@keyframes tp-pop{from{transform:scale(1.3)}}
.tp-owned{display:flex;gap:3px;flex-wrap:wrap}
.tp-owned i{width:12px;height:10px;border-radius:2px;background:#8a5a2b;display:inline-block}
.tp-badge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--panel2);color:var(--muted)}
.tp-badge.hot{background:var(--accent);color:var(--ink)}
.tp-hand{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tp-disc{display:inline-flex;align-items:center;gap:6px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--panel2);font:inherit;font-weight:700;color:var(--fg);cursor:pointer}
.tp-disc.sel{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.tp-disc:disabled{opacity:.35;cursor:default}
.tp-disc .tp-chest{width:34px;height:14px}
.tp-step{display:inline-flex;align-items:center;gap:6px}
.tp-step button{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;font-size:20px;cursor:pointer}
.tp-step b{min-width:2ch;text-align:center;font-size:1.4rem}
.tp-banner{text-align:center;padding:16px;border-radius:20px;margin-bottom:14px;border:1px solid var(--line);background:var(--panel2);animation:tp-pop .4s ease}
.tp-banner.win{border-color:var(--accent)}.tp-banner.lose{border-color:var(--key)}
.tp-banner .tp-big{font-size:clamp(1.5rem,5vw,2.4rem)}
.tp-panel .tp-chest{margin:0 3px}
`;
