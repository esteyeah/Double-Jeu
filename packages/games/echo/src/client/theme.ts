/** Décor du jeu (feuille de style injectée par le plateau et la scène). */
export const ECHO_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800&display=swap');
.ec{--bg:#081a1f;--panel:rgba(15,42,49,.85);--panel2:rgba(22,56,66,.92);--line:rgba(160,240,230,.16);--fg:#e9fbf8;--muted:#9cc3c0;--accent:#5eead4;--ink:#03201c;--key:#f0abfc;position:relative;min-height:100dvh;color:var(--fg);font-family:'Outfit',system-ui,sans-serif;font-size:15px;line-height:1.45;background:radial-gradient(70% 50% at 50% 0%,rgba(94,234,212,.16),transparent 70%),radial-gradient(50% 40% at 100% 100%,rgba(240,171,252,.12),transparent 70%),var(--bg);overflow:hidden;overflow:clip;isolation:isolate}
.ec.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);--fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--accent:var(--color-accent,#8b9dff);--ink:#0b0d14;min-height:0;background:none;overflow:visible;font-family:inherit}
.ec *{box-sizing:border-box}
.ec-wrap{max-width:1100px;margin:0 auto;padding:4.4rem 14px 6rem}
.ec.plain .ec-wrap{padding:0 0 4rem}
.ec-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:14px}
.ec-title{font-family:'Outfit',system-ui,sans-serif;font-size:2rem;font-weight:700;line-height:1.1;margin:0;color:var(--accent)}
.ec.plain .ec-title{display:none}
.ec-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.ec-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.ec-chip b{color:var(--fg)}
.ec-players{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.ec-pl{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px}
.ec-pl small{font-weight:500;color:var(--muted)}
.ec-pl.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.ec-pl.done::after{content:'✓';color:var(--accent);font-weight:800}
.ec-pl.out{opacity:.45;text-decoration:line-through}
.ec-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;margin-bottom:14px}
.ec-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.ec-muted{color:var(--muted);font-size:14px}
.ec-big{font-family:'Outfit',system-ui,sans-serif;font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;font-weight:700;word-break:break-word}
.ec.plain .ec-big{font-family:inherit;font-weight:800}
.ec-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ec-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:var(--accent)}
.ec-btn:disabled{opacity:.45;cursor:default}
.ec-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.ec-input{flex:1 1 200px;min-width:0;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--fg);font:inherit;padding:11px 14px}
.ec-input:focus{outline:2px solid var(--accent);outline-offset:1px}
.ec-act{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;border:1px solid var(--line);background:var(--panel2);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.ec-act p{margin:0;flex:1 1 220px;font-weight:600}
.ec-act p small{display:block;font-weight:400;color:var(--muted)}
.ec-err{color:#ff6a5f;font-size:13px;width:100%}
.P::before{content:'';position:absolute;inset:-20%;z-index:-1;pointer-events:none;background:repeating-radial-gradient(circle at 50% 30%,rgba(94,234,212,.07) 0 2px,transparent 2px 46px);animation:ec-wave 9s linear infinite}
.ec.plain::before{display:none}
@keyframes ec-wave{to{transform:scale(1.15);opacity:.4}}
.ec-card{position:relative;display:grid;place-items:center;text-align:center;min-height:190px;padding:22px;border-radius:26px;background:linear-gradient(160deg,var(--panel2),var(--panel));border:1px solid var(--line);margin-bottom:14px;overflow:hidden}
.ec-card .ec-big{color:var(--accent);text-transform:uppercase;letter-spacing:.03em}
.ec-card.secret .ec-big{color:var(--fg);opacity:.9}
.ec-clues{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ec-clue{position:relative;padding:16px 12px 12px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);text-align:center;animation:ec-in .35s ease}
.ec-clue .w{font-family:'Outfit',system-ui,sans-serif;font-size:1.35rem;font-weight:700;word-break:break-word}
.ec-clue .by{font-size:12px;color:var(--muted);margin-top:4px}
.ec-clue.out{opacity:.55}
.ec-clue.out .w{text-decoration:line-through;text-decoration-color:var(--key)}
.ec-clue.hidden .w{color:var(--muted);font-size:1rem}
.ec-clue .tag{position:absolute;top:6px;right:8px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--key)}
@keyframes ec-in{from{transform:translateY(8px);opacity:0}}
.ec-verdict{font-size:1.2rem;font-weight:700;margin-top:6px}
.ec-verdict.ok{color:var(--accent)}.ec-verdict.bad{color:var(--key)}
.ec-meter{display:flex;gap:4px;flex-wrap:wrap}
.ec-meter span{width:12px;height:12px;border-radius:4px;background:rgba(255,255,255,.1)}
.ec-meter span.ok{background:var(--accent)}.ec-meter span.ko{background:var(--key);opacity:.7}
`;
