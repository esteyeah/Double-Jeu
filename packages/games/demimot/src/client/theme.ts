/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const DM_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap');
.dm{--bg:#1a1426;--panel:rgba(38,29,56,.86);--panel2:rgba(52,40,76,.94);--line:rgba(255,220,200,.15);--fg:#fbf3ff;--muted:#bfb0d6;--accent:#fb7185;--ink:#2a0712;--key:#fde68a;--display:'Baloo 2',system-ui,sans-serif;position:relative;min-height:100dvh;color:var(--fg);font-family:'Baloo 2',system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(60% 50% at 15% 0%,rgba(251,191,36,.18),transparent 70%),radial-gradient(60% 50% at 85% 100%,rgba(147,197,253,.18),transparent 70%),var(--bg);overflow:hidden;overflow:clip;isolation:isolate}
.dm.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.dm *{box-sizing:border-box}
.dm-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.dm.plain{--display:inherit}
.dm.plain .dm-wrap{padding:0 0 4rem}
.dm-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.dm-title{font-family:'Baloo 2',system-ui,sans-serif;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.dm.plain .dm-title{display:none}
.dm-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.dm-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.dm-chip b{color:var(--fg)}
.dm-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.dm-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.dm-pl small{font-weight:500;color:var(--muted)}
.dm-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.dm-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.dm-pl.out{opacity:.45;text-decoration:line-through}
.dm-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.dm-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.dm-muted{color:var(--muted);font-size:14px}
.dm-big{font-family:'Baloo 2',system-ui,sans-serif;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.dm.plain .dm-big{font-family:inherit;font-weight:800}
.dm-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.dm-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.dm-btn:disabled{opacity:.45;cursor:default}
.dm-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.dm-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.dm-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.dm-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.dm-act p{margin:0;flex:1 1 220px;font-weight:600}
.dm-act p small{display:block;font-weight:400;color:var(--muted)}
.dm-err{color:#ff6a5f;font-size:13px;width:100%}
.dm-teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
@media (max-width:640px){.dm-teams{grid-template-columns:1fr}}
.dm-team{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:14px;position:relative;transition:box-shadow .2s,border-color .2s}
.dm-team.t0{--team:#fbbf24}.dm-team.t1{--team:#93c5fd}
.dm-team.mine{border-color:var(--team);box-shadow:0 0 0 1px var(--team)}
.dm-team.found{background:linear-gradient(160deg,color-mix(in srgb,var(--team) 22%,transparent),var(--panel))}
.dm-team.out{opacity:.6}
.dm-team-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.dm-team-name{font-family:var(--display);font-size:1.25rem;font-weight:700;color:var(--team)}
.dm-score{font-family:var(--display);font-size:2.2rem;font-weight:800;line-height:1;color:var(--team)}
.dm-members{display:flex;flex-wrap:wrap;gap:6px}
.dm-status{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px}
.dm-tries{display:inline-flex;gap:5px}
.dm-tries i{width:12px;height:12px;border-radius:50%;background:var(--team);box-shadow:0 0 8px color-mix(in srgb,var(--team) 60%,transparent)}
.dm-tries i.used{background:transparent;border:2px solid var(--line);box-shadow:none}
.dm-badge{font-size:12px;padding:3px 10px;border-radius:99px}
.dm-badge.ok{background:var(--team);color:#111}
.dm-badge.ko{border:1px solid var(--line);color:var(--muted)}
.dm-gain{margin-left:auto;font-family:var(--display);font-size:1.4rem;color:var(--team)}
.dm-log{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dm-tag{font-weight:600;font-size:13px;padding:3px 9px;border-radius:10px;background:var(--panel2);border:1px solid var(--line)}
.dm-tag.ok{border-color:#4ade80;color:#4ade80}.dm-tag.ko{text-decoration:line-through;color:var(--muted)}
.dm-mark{display:flex;gap:8px;margin-top:12px}
.dm-mark .dm-btn{flex:1}
.dm-btn.ok{background:var(--team,var(--accent))}
.dm-card{text-align:center;padding:26px 16px;margin-bottom:14px;border-radius:26px;border:1px solid var(--line);background:radial-gradient(80% 90% at 50% 0%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 70%),var(--panel)}
.dm-card.secret .dm-big{opacity:.55}
.dm-card .dm-big{margin:6px 0}
.dm-grace{display:inline-block;margin-top:10px;padding:6px 14px;border-radius:99px;background:var(--key);color:#111;font-weight:700;animation:dm-pulse 1s infinite}
.dm-limit{margin-top:8px;color:var(--muted);font-weight:600}
.dm-verdict{font-weight:600;margin:10px 0 0}
.dm-act textarea.dm-input{flex:1 1 100%;resize:vertical}
@keyframes dm-pulse{50%{transform:scale(1.06)}}
`;
