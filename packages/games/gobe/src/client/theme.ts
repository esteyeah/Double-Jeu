/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const GM_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@500;700;800&display=swap');
.gm{--bg:#0c1d17;--panel:rgba(19,43,35,.86);--panel2:rgba(26,58,47,.94);--line:rgba(190,255,220,.15);--fg:#effff6;--muted:#a7c9b8;--accent:#bef264;--ink:#14270a;--key:#fde047;--display:'Lilita One',system-ui,sans-serif;position:relative;min-height:100dvh;color:var(--fg);font-family:'Nunito',system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(60% 50% at 0% 0%,rgba(134,239,172,.18),transparent 70%),radial-gradient(60% 50% at 100% 100%,rgba(253,164,175,.16),transparent 70%),var(--bg);overflow:hidden;overflow:clip;isolation:isolate}
.gm.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.gm *{box-sizing:border-box}
.gm-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.gm.plain{--display:inherit}
.gm.plain .gm-wrap{padding:0 0 4rem}
.gm-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.gm-title{font-family:'Lilita One',system-ui,sans-serif;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.gm.plain .gm-title{display:none}
.gm-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.gm-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.gm-chip b{color:var(--fg)}
.gm-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.gm-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.gm-pl small{font-weight:500;color:var(--muted)}
.gm-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.gm-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.gm-pl.out{opacity:.45;text-decoration:line-through}
.gm-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.gm-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.gm-muted{color:var(--muted);font-size:14px}
.gm-big{font-family:'Lilita One',system-ui,sans-serif;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.gm.plain .gm-big{font-family:inherit;font-weight:800}
.gm-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.gm-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.gm-btn:disabled{opacity:.45;cursor:default}
.gm-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.gm-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.gm-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.gm-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.gm-act p{margin:0;flex:1 1 220px;font-weight:600}
.gm-act p small{display:block;font-weight:400;color:var(--muted)}
.gm-err{color:#ff6a5f;font-size:13px;width:100%}
.gm-teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
@media (max-width:640px){.gm-teams{grid-template-columns:1fr}}
.gm-team{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:14px}
.gm-team.t0{--team:#86efac}.gm-team.t1{--team:#fda4af}
.gm-team.mine{border-color:var(--team);box-shadow:0 0 0 1px var(--team)}
.gm-team.hit{animation:gm-gulp .6s ease 2}
@keyframes gm-gulp{40%{transform:scale(.97) rotate(-1deg)}}
.gm-team-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.gm-team-name{font-family:var(--display);font-size:1.3rem;color:var(--team)}
.gm-role{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;padding:3px 10px;border-radius:99px;border:1px solid var(--team);color:var(--team)}
.gm-flies{display:flex;gap:4px;margin:8px 0;font-size:20px}
.gm-flies span{filter:grayscale(1);opacity:.22}
.gm-flies span.eaten{filter:none;opacity:1;animation:gm-buzz 2s ease-in-out infinite}
@keyframes gm-buzz{50%{transform:translate(1px,-2px) rotate(8deg)}}
.gm-members{display:flex;flex-wrap:wrap;gap:6px}
.gm-q{text-align:center;padding:24px 16px;margin-bottom:14px;border-radius:26px;border:1px solid var(--line);background:radial-gradient(90% 100% at 50% 0%,color-mix(in srgb,var(--accent) 20%,transparent),transparent 70%),var(--panel)}
.gm-q .gm-big{font-size:clamp(1.35rem,4.5vw,2.1rem);line-height:1.2}
.gm-secret{margin:12px auto 0;display:inline-block;padding:8px 14px;border-radius:14px;background:var(--panel2);border:1px dashed var(--key)}
.gm-secret b{color:var(--key)}
.gm-fake{padding:8px 0;font-weight:700}
.gm-fake small{font-weight:500;color:var(--muted)}
.gm-opts{display:grid;gap:10px}
.gm-opt{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 14px;text-align:left;padding:14px 16px;border-radius:18px;border:2px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;cursor:pointer}
.gm-opt:disabled{cursor:default}
.gm-opt.sel{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.gm-opt.truth{border-color:#4ade80}
.gm-opt.lie{opacity:.75}
.gm-letter{grid-row:span 2;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-family:var(--display);font-size:1.2rem;background:var(--accent);color:var(--ink)}
.gm-text{font-size:1.1rem;font-weight:700}
.gm-meta{grid-column:2;color:var(--muted);font-size:12.5px}
.gm-act form p{flex:1 1 100%}
.gm-purse{margin:8px 0 4px;font-weight:700;color:var(--muted)}
.gm-purse b{font-family:var(--display);font-size:1.8rem;color:var(--team);margin-right:4px}
.gm-purse em{font-style:normal;font-weight:800;margin-left:8px}
.gm-purse em.up{color:#4ade80}.gm-purse em.down{color:#fb7185}
.gm-coins{display:flex;flex-wrap:wrap;gap:3px;margin-bottom:10px;min-height:12px}
.gm-coins i{width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff6b0,#eab308 60%,#a16207);box-shadow:0 1px 2px rgba(0,0,0,.4)}
.gm-opt{grid-template-columns:auto 1fr auto;cursor:default}
.gm-opt .gm-meta{grid-column:2}
.gm-stake{grid-column:3;grid-row:1 / span 2;display:flex;align-items:center;gap:6px}
.gm-stake b{min-width:28px;text-align:center;font-family:var(--display);font-size:1.4rem}
.gm-step{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;font-size:1.2rem;font-weight:800;cursor:pointer}
.gm-step:disabled{opacity:.35;cursor:default}
.gm-all{border:1px dashed var(--accent);background:none;color:var(--accent);border-radius:10px;padding:6px 8px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.gm-bet{font-size:1.05rem!important;white-space:nowrap}
.gm-opt.lie .gm-bet{color:#fb7185}
.gm-opt.truth .gm-bet{color:#4ade80}
@media (max-width:560px){.gm-opt{grid-template-columns:auto 1fr}.gm-stake{grid-column:1 / -1;grid-row:auto;justify-content:flex-end}}
`;
