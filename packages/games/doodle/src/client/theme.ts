/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const DOODLE_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Nunito:wght@400;700;800&display=swap');
.dd{--bg:#fbf5e9;--panel:#fffdf8;--panel2:#f3ecdc;--line:rgba(40,32,20,.18);--fg:#26201a;--muted:#7a6d5d;--accent:#ff5a5f;--ink:#ffffff;--key:#2f7de1;position:relative;min-height:100dvh;color:var(--fg);font-family:'Nunito',system-ui,sans-serif;font-size:15px;line-height:1.45;background:var(--bg);overflow:hidden;overflow:clip;isolation:isolate}
.dd.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.dd *{box-sizing:border-box}
.dd-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.dd.plain .dd-wrap{padding:0 0 4rem}
.dd-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.dd-title{font-family:'Gochi Hand',cursive;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.dd.plain .dd-title{display:none}
.dd-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.dd-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.dd-chip b{color:var(--fg)}
.dd-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.dd-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.dd-pl small{font-weight:500;color:var(--muted)}
.dd-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.dd-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.dd-pl.out{opacity:.45;text-decoration:line-through}
.dd-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.dd-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.dd-muted{color:var(--muted);font-size:14px}
.dd-big{font-family:'Gochi Hand',cursive;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.dd.plain .dd-big{font-family:inherit;font-weight:800}
.dd-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.dd-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.dd-btn:disabled{opacity:.45;cursor:default}
.dd-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.dd-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.dd-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.dd-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.dd-act p{margin:0;flex:1 1 220px;font-weight:600}
.dd-act p small{display:block;font-weight:400;color:var(--muted)}
.dd-err{color:#ff6a5f;font-size:13px;width:100%}
.P{color-scheme:light}
.P::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(47,125,225,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(47,125,225,.08) 1px,transparent 1px);background-size:28px 28px}
.dd.plain::before{display:none}
.dd.plain{color-scheme:normal}
.dd-title{transform:rotate(-1.5deg);font-size:2.3rem;color:var(--accent);text-shadow:2px 2px 0 rgba(0,0,0,.08)}
.dd-main{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(260px,.85fr);gap:14px;align-items:start}
@media (max-width:820px){.dd-main{grid-template-columns:minmax(0,1fr)}}
.dd-paper{position:relative;width:100%;aspect-ratio:1;border-radius:18px;background:#fff;border:2px solid #26201a;box-shadow:6px 6px 0 rgba(38,32,26,.85);overflow:hidden;touch-action:none}
.dd.plain .dd-paper{border-color:var(--line);box-shadow:none}
.dd-paper canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dd-paper .veil{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;color:#7a6d5d;font-size:1.05rem;background:repeating-linear-gradient(45deg,#fff,#fff 12px,#faf6ee 12px,#faf6ee 24px)}
.dd-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
.dd-sw{width:32px;height:32px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.18);cursor:pointer;padding:0}
.dd-sw.sel{box-shadow:0 0 0 3px var(--fg)}
.dd-wd{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--panel);display:grid;place-items:center;cursor:pointer;padding:0}
.dd-wd.sel{border-color:var(--fg);box-shadow:0 0 0 1px var(--fg)}
.dd-wd i{display:block;border-radius:50%;background:var(--fg)}
.dd-timer{font-family:'Gochi Hand',cursive;font-size:1.6rem;color:var(--accent)}
.dd-prompt{font-family:'Gochi Hand',cursive;font-size:clamp(1.6rem,5vw,2.3rem);line-height:1.1;color:var(--fg)}
.dd.plain .dd-prompt{font-family:inherit;font-weight:800}
.dd-opts{display:flex;flex-direction:column;gap:8px}
.dd-opt{display:flex;flex-direction:column;gap:4px;text-align:left;padding:12px 14px;border-radius:16px;border:2px solid var(--line);background:var(--panel);font:inherit;color:var(--fg);cursor:pointer}
.dd-opt:disabled{cursor:default}
.dd-opt.sel{border-color:var(--accent);box-shadow:3px 3px 0 var(--accent)}
.dd-opt.mine{opacity:.55}
.dd-opt.real{border-color:#30a46c;background:rgba(48,164,108,.1)}
.dd-opt .t{font-weight:700;font-size:1.05rem}
.dd-opt .m{font-size:12.5px;color:var(--muted)}
.dd-choice{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.dd-choice button{padding:18px;border-radius:18px;border:2px solid #26201a;background:#fff;box-shadow:4px 4px 0 #26201a;font-family:'Gochi Hand',cursive;font-size:1.5rem;cursor:pointer;color:#26201a}
.dd.plain .dd-choice button{font-family:inherit;font-size:1.1rem;font-weight:700;border-color:var(--line);box-shadow:none;background:var(--panel);color:var(--fg)}
.dd-scores{display:flex;flex-direction:column;gap:6px}
.dd-score{display:flex;justify-content:space-between;gap:8px;font-weight:700}
.dd-score .g{color:#30a46c;font-size:13px}
`;
