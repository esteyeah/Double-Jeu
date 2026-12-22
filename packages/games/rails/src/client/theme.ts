/** Décor de Grandes Lignes : une ambiance par carte (Europe marine, France des stades, Pays du Sud carte postale). */
export const RAILS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Oswald:wght@500;700&family=Inter:wght@400;500;600;700&family=Baloo+2:wght@600;800&family=Pacifico&family=Bungee&family=Bangers&family=Press+Start+2P&family=Cinzel:wght@700;800;900&family=Permanent+Marker&display=swap');
.rl{position:relative;min-height:100dvh;display:flex;flex-direction:column;isolation:isolate;font-family:'Inter',system-ui,sans-serif;font-size:14px;line-height:1.45;color:var(--ink);background:var(--bg);
  --bg:#0f1a33;--ink:#eef2fa;--muted:#a9b6cf;--panel:#16264a;--panel2:#1d3160;--line:rgba(201,209,224,.22);--accent:#E9A15B;--accent-ink:#1a1206;--map:#14213D;--title:'Space Grotesk',sans-serif;
  --color-fg:var(--ink);--color-muted:var(--muted);--color-accent:var(--accent);--color-bg:var(--bg);--color-surface:var(--panel);--color-surface-2:var(--panel2);--color-line:var(--line);color-scheme:dark}
.rl.france{--bg:#0d2b2f;--ink:#f4f1e6;--muted:#a9cdb5;--panel:#123a3f;--panel2:#18494f;--line:rgba(191,227,196,.25);--accent:#9EE0A9;--accent-ink:#0b2412;--map:#1e5a2b;--title:'Oswald',sans-serif}
.rl.sud{--bg:#f3e6cc;--ink:#3b2a1a;--muted:#86684a;--panel:#fff8ea;--panel2:#f8ecd3;--line:rgba(120,80,40,.22);--accent:#C8553D;--accent-ink:#fff8ea;--map:#e9dcc0;--title:'Baloo 2',sans-serif;color-scheme:light}
.rl *{box-sizing:border-box}
.rl-top{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 10px;padding-right:150px;border-bottom:1px solid var(--line);background:var(--panel)}
.rl-brand{font-family:var(--title);font-weight:700;font-size:18px;letter-spacing:.02em;margin-right:6px;color:var(--accent)}
.rl.sud .rl-brand{font-family:'Pacifico',cursive;font-weight:400}
.rl.rap{--bg:#120c2c;--ink:#f4eeff;--muted:#a99bd6;--panel:#1a1240;--panel2:#241a55;--line:rgba(185,169,255,.25);--accent:#FF5FB8;--accent-ink:#1a0a24;--map:#1a1145;--title:'Bungee',sans-serif}
.rl.rap .rl-brand{font-weight:400}
.rl.pop{--bg:#fff8e7;--ink:#23324a;--muted:#7a6a4c;--panel:#ffefc7;--panel2:#ffe3a3;--line:rgba(35,50,74,.2);--accent:#E03131;--accent-ink:#fff8e7;--map:#6CC3EA;--title:'Bangers',sans-serif;color-scheme:light}
.rl.pop .rl-brand{font-weight:400;letter-spacing:1px}
.rl.jeux{--bg:#fffdf6;--ink:#1f2340;--muted:#6b6470;--panel:#fff1d6;--panel2:#ffe2a8;--line:rgba(31,35,64,.2);--accent:#E4002B;--accent-ink:#fffdf6;--map:#2FB3EA;--title:'Press Start 2P',monospace;color-scheme:light}
.rl.jeux .rl-brand{font-weight:400;font-size:13px;letter-spacing:0}
.rl.jeux .rl-lastpop b{font-size:24px;line-height:1.4}
.rl.jeux .rl-h{font-size:9px;letter-spacing:.04em;line-height:1.6}
.rl.jeux .rl-pts{font-size:.78em}
.rl.jeux .rl-dlg h3{font-size:14px;line-height:1.5}
.rl.jeux .rl-last{font-size:11px}
.rl.jeux .rl-offer h3{font-size:13px;line-height:1.5}
.rl.legendes{--bg:#1e150d;--ink:#f3e6c6;--muted:#c2ad80;--panel:#2b1f13;--panel2:#3a2a1a;--line:rgba(240,217,160,.25);--accent:#F0BE3C;--accent-ink:#2b1e12;--map:#1f6f86;--title:'Cinzel',serif}
.rl-mlabel{display:block;font-family:'Permanent Marker',cursive;font-size:11.5px;color:var(--accent);font-weight:400}
.rl-p{display:flex;align-items:center;gap:6px;padding:3px 9px 3px 4px;border-radius:999px;background:var(--panel2);border:2px solid transparent;font-size:12.5px;white-space:nowrap}
.rl-p.on{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 25%,transparent)}
.rl-p .dot{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.85);flex:none}
.rl-wag{display:inline-flex;flex-direction:column;gap:2px;min-width:88px;padding:1px 7px 3px;border-radius:8px;background:var(--panel);border:1px solid var(--line);line-height:1.25}
.rl-wag .n b{font-size:15px;font-variant-numeric:tabular-nums}
.rl-wag .bar{display:block;height:5px;border-radius:3px;background:var(--line);overflow:hidden}
.rl-wag .bar i{display:block;height:100%;border-radius:3px;transition:width .5s}
.rl-wag.mid{border-color:#E8890C}
.rl-wag.low{border-color:#E02424;background:#E02424;color:#fff;animation:rl-low 1.2s ease-in-out infinite}
.rl-wag.low .bar{background:rgba(255,255,255,.35)}.rl-wag.low .bar i{background:#fff!important}
@keyframes rl-low{50%{box-shadow:0 0 0 4px rgba(224,36,36,.35)}}
@media (prefers-reduced-motion:reduce){.rl-wag.low{animation:none}}
.rl-p b{font-weight:700}.rl-p small{color:var(--muted)}
.rl-main{flex:1;display:flex;min-height:0}
.rl-mapwrap{flex:1;position:relative;overflow:auto;min-height:52vh;background:var(--map);touch-action:pan-x pan-y}
.rl-map{display:block;margin:auto}
.rl-zoom{position:sticky;left:8px;top:8px;z-index:2;display:inline-flex;gap:4px;margin:8px}
.rl-zoom button{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font-weight:700;font-size:17px;cursor:pointer}
.rl.legendes .rl-zoom{display:flex;width:max-content;left:auto;right:8px;margin-left:auto}
.rl-side{width:340px;flex:none;display:flex;flex-direction:column;gap:10px;padding:10px;background:var(--panel);border-left:1px solid var(--line);overflow:auto;max-height:calc(100dvh - 52px)}
@media (max-width:900px){.rl-main{flex-direction:column}.rl-side{width:auto;border-left:0;border-top:1px solid var(--line);max-height:none}.rl-mapwrap{min-height:56vh;max-height:66vh}}
.rl-h{font-family:var(--title);font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:2px 0 6px;display:flex;justify-content:space-between;align-items:baseline}
.rl-status{padding:9px 11px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);font-weight:600}
.rl-status.me{background:color-mix(in srgb,var(--accent) 22%,var(--panel2));border-color:var(--accent)}
.rl-cards{display:flex;flex-wrap:wrap;gap:6px}
.rl-card{position:relative;width:46px;height:64px;border-radius:8px;border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 5px rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px;font-weight:800;font-size:15px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);cursor:default;transition:transform .12s}
.rl-card svg{position:absolute;top:9px;left:50%;transform:translateX(-50%);opacity:.9}
.rl-card.loco{background:conic-gradient(from 200deg,#C0392B,#E07A2F,#F2C94C,#2E8B57,#3E86D6,#B5478F,#C0392B)!important}
.rl-card.btn{cursor:pointer}.rl-card.btn:hover{transform:translateY(-3px)}
.rl-card.off{opacity:.35;cursor:not-allowed}
.rl-card.empty{background:transparent!important;border-style:dashed;box-shadow:none}
.rl-card.back{background:repeating-linear-gradient(45deg,var(--panel2) 0 6px,color-mix(in srgb,var(--accent) 35%,var(--panel2)) 6px 12px)!important;color:var(--ink);text-shadow:none}
.rl-btn{appearance:none;border:0;border-radius:10px;padding:9px 13px;font-weight:700;cursor:pointer;background:var(--accent);color:var(--accent-ink);font-family:inherit;font-size:14px}
.rl-btn:disabled{opacity:.4;cursor:not-allowed}
.rl-btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
.rl-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.rl-mis{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.rl-mis li{display:flex;justify-content:space-between;gap:8px;padding:6px 9px;border-radius:9px;background:var(--panel2);border:1px solid var(--line);cursor:default}
.rl-mis li.done{border-color:#3fae64;background:color-mix(in srgb,#3fae64 18%,var(--panel2))}
.rl-mis li.long{border-left:4px solid var(--accent)}
.rl-mis li.pick{cursor:pointer}.rl-mis li.sel{outline:2px solid var(--accent)}
.rl-pts{font-family:var(--title);font-weight:700;color:var(--accent);white-space:nowrap}
.rl-log{font-size:12.5px;color:var(--muted);display:flex;flex-direction:column;gap:3px;max-height:180px;overflow:auto}
.rl-log b{color:var(--ink)}
.rl-modal{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:rgba(0,0,0,.5);padding:14px}
.rl-dlg{width:min(460px,100%);max-height:90dvh;overflow:auto;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.rl-dlg h3{font-family:var(--title);font-size:21px;margin:0 0 4px}
.rl-dlg p{margin:0 0 10px;color:var(--muted)}
.rl-pay{display:flex;align-items:center;gap:8px;width:100%;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);cursor:pointer;font:inherit;margin-bottom:6px}
.rl-pay:hover{border-color:var(--accent)}
.rl-chip{display:inline-block;width:20px;height:28px;border-radius:5px;border:1.5px solid rgba(255,255,255,.85);box-shadow:0 1px 2px rgba(0,0,0,.3)}
.rl-chip.loco{background:conic-gradient(#C0392B,#E07A2F,#F2C94C,#2E8B57,#3E86D6,#B5478F,#C0392B)!important}
.rl-final{width:100%;border-collapse:collapse;font-size:13px}
.rl-final th,.rl-final td{padding:5px 6px;border-bottom:1px solid var(--line);text-align:right}
.rl-final th:first-child,.rl-final td:first-child{text-align:left}
.rl-final tr.win td{font-weight:800;color:var(--accent)}
.rl-slot{cursor:default;transition:opacity .15s}
.rl-route.can .rl-slot{cursor:pointer}
.rl-route.can:hover .rl-slot{filter:brightness(1.25) drop-shadow(0 0 3px #fff)}
.rl-route.dead{opacity:.28}
.rl-route.claimed .rl-slot{animation:rl-drop .5s ease-out both}
@keyframes rl-drop{from{transform:translateY(-14px);opacity:0}}
.rl-target{animation:rl-pulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes rl-pulse{50%{opacity:.35}}
.rl-last{position:sticky;top:0;left:0;z-index:3;margin:0;padding:8px 14px;text-align:center;font-family:var(--title);font-weight:700;font-size:16px;letter-spacing:.02em;color:#fff;background:linear-gradient(90deg,#b3241b,#e0542f,#b3241b);box-shadow:0 3px 12px rgba(0,0,0,.35)}
.rl-last span{font-family:'Inter',sans-serif;font-weight:500;font-size:13px;opacity:.95}
.rl-last.me{animation:rl-blink 1.2s ease-in-out infinite}
@keyframes rl-blink{50%{filter:brightness(1.25)}}
.rl-lastpop{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(0,0,0,.35);cursor:pointer;animation:rl-fade 4.5s ease both}
.rl-lastpop>div{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:min(520px,92vw);padding:22px 28px;border-radius:20px;background:linear-gradient(160deg,#c0392b,#8f1a12);color:#fff;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5);border:3px solid #fff;animation:rl-zoom .5s cubic-bezier(.2,1.6,.4,1) both}
.rl-lastpop b{font-family:var(--title);font-size:42px;line-height:1.05;text-transform:uppercase;letter-spacing:.04em}
.rl-lastpop span{font-size:15px}
@keyframes rl-zoom{from{transform:scale(.4);opacity:0}}
@keyframes rl-fade{0%,85%{opacity:1}100%{opacity:0}}
.rl-offer{position:fixed;left:12px;bottom:12px;z-index:40;width:min(420px,calc(100vw - 24px));max-height:min(62dvh,520px);overflow:auto;background:color-mix(in srgb,var(--panel) 94%,transparent);backdrop-filter:blur(6px);color:var(--ink);border:2px solid var(--accent);border-radius:16px;padding:12px 14px;box-shadow:0 14px 40px rgba(0,0,0,.45)}
.rl-offer h3{font-family:var(--title);font-size:19px;margin:0}
.rl-offer p{margin:4px 0 8px;color:var(--muted);font-size:12.5px}
.rl-offer-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rl-offer-head .rl-btn{padding:6px 10px;font-size:13px}
.rl-offer-pill{position:fixed;left:12px;bottom:12px;z-index:40;appearance:none;border:2px solid #fff;border-radius:999px;padding:10px 16px;font:700 14px 'Inter',sans-serif;background:var(--accent);color:var(--accent-ink);box-shadow:0 8px 24px rgba(0,0,0,.4);cursor:pointer;animation:rl-blink 1.6s ease-in-out infinite}
.rl-num{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#F2C94C;color:#1a1206;font-size:12px;margin-right:2px}
.rl-mis li.sel{outline:2px solid var(--accent)}
.rl-hint{font-size:12px;color:var(--muted)}
`;
