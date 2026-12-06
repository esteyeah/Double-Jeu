/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const FS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Nunito:wght@500;700;800&display=swap');
.fs{--bg:#120d24;--panel:rgba(30,22,56,.86);--panel2:rgba(42,31,74,.94);--line:rgba(216,190,255,.16);--fg:#f6f0ff;--muted:#b9acd9;--accent:#c4b5fd;--ink:#1d0b3a;--key:#f9a8d4;position:relative;min-height:100dvh;color:var(--fg);font-family:'Nunito',system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(70% 50% at 50% 0%,rgba(192,132,252,.22),transparent 70%),radial-gradient(50% 40% at 0% 100%,rgba(244,114,182,.14),transparent 70%),var(--bg);overflow:hidden;overflow:clip;isolation:isolate}
.fs.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.fs *{box-sizing:border-box}
.fs-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.fs.plain .fs-wrap{padding:0 0 4rem}
.fs-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.fs-title{font-family:'Playfair Display',Georgia,serif;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.fs.plain .fs-title{display:none}
.fs-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.fs-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.fs-chip b{color:var(--fg)}
.fs-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.fs-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.fs-pl small{font-weight:500;color:var(--muted)}
.fs-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.fs-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.fs-pl.out{opacity:.45;text-decoration:line-through}
.fs-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.fs-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.fs-muted{color:var(--muted);font-size:14px}
.fs-big{font-family:'Playfair Display',Georgia,serif;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.fs.plain .fs-big{font-family:inherit;font-weight:800}
.fs-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.fs-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.fs-btn:disabled{opacity:.45;cursor:default}
.fs-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.fs-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.fs-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.fs-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.fs-act p{margin:0;flex:1 1 220px;font-weight:600}
.fs-act p small{display:block;font-weight:400;color:var(--muted)}
.fs-err{color:#ff6a5f;font-size:13px;width:100%}
.P::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff8 50%,transparent 51%),radial-gradient(1px 1px at 72% 12%,#fff7 50%,transparent 51%),radial-gradient(1.5px 1.5px at 40% 66%,#fff6 50%,transparent 51%),radial-gradient(1px 1px at 88% 52%,#fff8 50%,transparent 51%),radial-gradient(1px 1px at 22% 84%,#fff6 50%,transparent 51%);animation:fs-twinkle 6s ease-in-out infinite alternate}
.fs.plain::before{display:none}
@keyframes fs-twinkle{to{opacity:.4}}
.fs-pl b{font-weight:800;color:var(--accent)}
.fs-pl em{font-style:normal;font-weight:700;color:#4ade80}
.fs-prompt{text-align:center;padding:22px 16px;margin-bottom:14px;border-radius:26px;border:1px solid var(--line);background:radial-gradient(90% 100% at 50% 0%,color-mix(in srgb,var(--accent) 20%,transparent),transparent 70%),var(--panel)}
.fs-prompt .fs-big{font-style:italic}
.fs-prompt .fs-big.q{font-size:clamp(1.35rem,4.5vw,2.1rem);font-style:normal;line-height:1.2}
.fs-answer{margin:12px 0 0;font-size:1.1rem}
.fs-answer b{color:#4ade80}
.fs-hand{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:12px}
.fs-table{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.fs-cardbtn{padding:0;border:3px solid transparent;border-radius:16px;background:none;cursor:pointer;transition:transform .15s,border-color .15s;line-height:0}
.fs-cardbtn:hover{transform:translateY(-4px)}
.fs-cardbtn.sel{border-color:var(--accent);transform:translateY(-6px) rotate(-1deg);box-shadow:0 14px 30px rgba(0,0,0,.45)}
.fs-dream{width:100%;height:auto;display:block;border-radius:13px;box-shadow:0 10px 24px rgba(0,0,0,.4);background:#111}
.fs-one{max-width:150px}
.fs-zw{position:relative;display:grid;-webkit-touch-callout:none;user-select:none}
.fs-zw>.fs-entry{height:100%}
.fs-loupe{position:absolute;top:8px;right:8px;z-index:2;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,8,18,.72);color:#fff;cursor:zoom-in;padding:0;opacity:.85}
.fs-loupe:hover,.fs-loupe:focus-visible{opacity:1;background:var(--accent)}
.fs-entry{position:relative;display:flex;flex-direction:column;gap:8px;text-align:left;padding:8px;border-radius:18px;border:2px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;cursor:pointer;transition:border-color .15s,transform .15s}
.fs-entry:not(:disabled):hover{border-color:color-mix(in srgb,var(--accent) 60%,transparent)}
.fs-entry:disabled{cursor:default}
.fs-entry.sel{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.fs-entry.mine{opacity:.7}
.fs-entry.truth{border-color:#4ade80;box-shadow:0 0 0 1px #4ade80,0 0 30px rgba(74,222,128,.25);opacity:1}
.fs-opts{display:grid;gap:10px}
.fs-opts .fs-entry{padding:14px 16px}
.fs-text{font-size:1.1rem;font-weight:700}
.fs-meta{font-size:12.5px;color:var(--muted);line-height:1.3}
.fs-num{position:absolute;top:14px;left:14px;z-index:1;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:var(--accent);color:var(--ink)}
.fs-act form p{flex:1 1 100%}
`;
