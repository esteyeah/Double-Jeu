/** Décor des Échecs Sournois : ardoise claire et laiton, comme la première version du jeu. */
export const CHESS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Noto+Sans+Symbols+2&display=swap');
.ch{position:relative;min-height:100dvh;overflow:hidden;overflow:clip;isolation:isolate;color:#18202d;font-family:'Instrument Sans','Segoe UI',system-ui,sans-serif;font-size:15px;line-height:1.5;
  --ch-bg:#eceff3;--ch-surface:#ffffff;--ch-surface2:#f5f7fa;--ch-line:#d3d9e2;--ch-muted:#5a6475;--ch-accent:#a8701a;--ch-accent-ink:#ffffff;
  --sq-l:#e3e8ef;--sq-d:#7690ae;--void:#0a0d12;--void-edge:#2a3342;--pw:#fbfaf6;--pw-edge:#1e2533;--pb:#1a1f2b;--pb-edge:#c9d2de;
  --sel:rgba(168,112,26,.55);--last:rgba(168,112,26,.28);--dot:rgba(24,32,45,.32);--mission:#a8701a;--vanish:#c2410c;--imposter:#6d3fd6;--swap:#0e7c86;
  --danger:#c0392b;--ok:#2f7d4f;--arrow:rgba(214,110,20,.82);--pre:rgba(192,57,43,.34);--pre-dot:rgba(192,57,43,.6);
  --color-fg:#18202d;--color-muted:#5a6475;--color-accent:#a8701a;--color-bg:#eceff3;--color-surface:#ffffff;--color-surface-2:#f5f7fa;--color-line:#d3d9e2;
  background:#eceff3}
.ch.dark{color:#e6eaf0;
  --ch-bg:#10141a;--ch-surface:#181f28;--ch-surface2:#1f2732;--ch-line:#2c3543;--ch-muted:#9aa5b6;--ch-accent:#e2a647;--ch-accent-ink:#1a1408;
  --sq-l:#aeb8c6;--sq-d:#4d6382;--void:#030407;--void-edge:#1c2430;--pw:#fbfaf6;--pw-edge:#1e2533;--pb:#161a23;--pb-edge:#b9c3d1;
  --sel:rgba(226,166,71,.6);--last:rgba(226,166,71,.3);--dot:rgba(10,14,20,.42);--mission:#e2a647;--vanish:#fb8a4c;--imposter:#a98bfa;--swap:#4fd1c5;
  --danger:#f0705f;--ok:#5fc48a;--arrow:rgba(240,140,40,.85);--pre:rgba(240,112,95,.38);--pre-dot:rgba(240,112,95,.75);
  --color-fg:#e6eaf0;--color-muted:#9aa5b6;--color-accent:#e2a647;--color-bg:#10141a;--color-surface:#181f28;--color-surface-2:#1f2732;--color-line:#2c3543;
  background:radial-gradient(90% 60% at 50% 0%,#1a222d 0%,#10141a 70%);color-scheme:dark}
.ch.dark .ch-sw{border-color:#e6eaf0}
.ch.dark .ch-board{box-shadow:0 1px 2px rgba(0,0,0,.3),0 10px 30px rgba(0,0,0,.45)}
.ch.dark .ch-btn.imp{color:#160d2c}.ch.dark .ch-btn.swp{color:#06201f}
.ch.dark .ch-promo{background:rgba(5,8,12,.75)}
.ch *{box-sizing:border-box}
.ch-wrap{max-width:1400px;margin:0 auto;padding:12px 14px 4rem}
.ch-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding-top:3.4rem}
.ch-head .ch-chips{width:100%}
.ch-title{font-family:'Bricolage Grotesque','Segoe UI',system-ui,sans-serif;font-size:2rem;font-weight:800;letter-spacing:-.02em}
.ch-title b{color:var(--ch-accent);font-weight:700}
.ch-chips{display:flex;flex-wrap:wrap;gap:6px}
.ch-chip{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:3px 9px;border-radius:99px;border:1px solid var(--cc,var(--ch-line));color:var(--cc,var(--ch-muted))}
.ch-play{display:grid;grid-template-columns:minmax(0,var(--ch-size,min(calc(100dvh - 9.4rem),900px))) minmax(280px,1fr);gap:24px;align-items:start}
.ch-main{display:flex;flex-direction:column;gap:8px;min-width:0}
@media (max-width:880px){.ch-title{font-size:1.6rem}.ch-wrap{padding-top:3.9rem}.ch-play{grid-template-columns:minmax(0,1fr);gap:16px}.ch-head{padding-top:0}}
.ch-boardwrap{position:relative}
.ch-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));aspect-ratio:1;width:100%;container-type:inline-size;border-radius:8px;overflow:hidden;
  box-shadow:0 1px 2px rgba(20,28,40,.06),0 8px 28px rgba(20,28,40,.14);user-select:none;-webkit-user-select:none;touch-action:manipulation}
.ch-cell{position:relative;border:0;padding:0;margin:0;min-width:0;min-height:0;overflow:hidden;display:grid;place-items:center;line-height:1;cursor:pointer;background:var(--sq);
  font-family:'Noto Sans Symbols 2','Segoe UI Symbol','DejaVu Sans',serif;font-size:10.4cqi}
.ch-cell.lt{--sq:var(--sq-l)}.ch-cell.dk{--sq:var(--sq-d)}
.ch-cell:focus-visible{outline:3px solid var(--ch-accent);outline-offset:-3px;z-index:2}
.ch-cell.last{box-shadow:inset 0 0 0 100cqi var(--last)}
.ch-cell.sel{box-shadow:inset 0 0 0 100cqi var(--sel)}
.ch-cell.premove{box-shadow:inset 0 0 0 100cqi var(--pre)}
.ch-cell.check{animation:ch-pulse 1.1s ease-in-out infinite;background:radial-gradient(circle,var(--danger) 0%,color-mix(in srgb,var(--danger) 40%,var(--sq)) 45%,var(--sq) 72%)}
.ch-cell.tgt::after{content:"";position:absolute;width:3.4cqi;height:3.4cqi;border-radius:50%;background:var(--dot);z-index:2}
.ch-cell.tgt.cap::after{width:10.6cqi;height:10.6cqi;background:transparent;border:1.1cqi solid var(--dot)}
.ch-cell.tgt.swp::after{width:10.6cqi;height:10.6cqi;background:transparent;border:1.1cqi solid var(--swap)}
.ch-cell.tgt.plc::after{width:5cqi;height:5cqi;background:var(--mission);opacity:.8}
.ch-cell.tgt.pre::after{background:var(--pre-dot)}
.ch-cell.tgt.pick::after{width:10.6cqi;height:10.6cqi;background:transparent;border:.8cqi dashed var(--imposter)}
.ch-cell.swpsrc::before{content:"";position:absolute;inset:.9cqi;border-radius:50%;border:.6cqi dotted var(--swap);z-index:1;pointer-events:none}
.ch-cell.mole::before{content:"";position:absolute;inset:.9cqi;border-radius:50%;border:.7cqi dashed var(--imposter);z-index:1;pointer-events:none}
.ch-cell.hole{animation:ch-fall .5s ease-out;background:radial-gradient(circle at 50% 45%,var(--void) 40%,var(--void-edge) 100%);cursor:default;box-shadow:inset 0 0 2.4cqi rgba(0,0,0,.9)}
.ch-pc{position:relative;z-index:1;pointer-events:none;transition:transform .12s}
.ch-pc.w{color:var(--pw);-webkit-text-stroke:.32cqi var(--pw-edge);paint-order:stroke fill;filter:drop-shadow(0 .3cqi .2cqi rgba(0,0,0,.35))}
.ch-pc.b{color:var(--pb);-webkit-text-stroke:.18cqi var(--pb-edge);paint-order:stroke fill;filter:drop-shadow(0 .3cqi .2cqi rgba(0,0,0,.3))}
.ch-coord{position:absolute;z-index:1;font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:2.1cqi;font-weight:600;line-height:1;pointer-events:none;color:var(--sq-d)}
.ch-cell.dk .ch-coord{color:var(--sq-l)}
.ch-coord.f{right:.7cqi;bottom:.6cqi}.ch-coord.r{left:.7cqi;top:.7cqi}
.ch-crack{position:absolute;inset:0;pointer-events:none;background-repeat:no-repeat;background-size:100% 100%;z-index:0}
.ch-crack.c1{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 34L17 38L25 49L39 52L47 63L58 66M25 49L22 60' stroke='rgba(255,255,255,.4)' stroke-width='1.2' transform='translate(.9 .9)'/%3E%3Cpath d='M3 34L17 38L25 49L39 52L47 63L58 66M25 49L22 60' stroke='rgba(12,16,24,.62)' stroke-width='1.6'/%3E%3C/svg%3E")}
.ch-crack.c2{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M47 63L53 57L58 66L50 70Z M71 24L77 27L74 33Z M22 60L16 62L19 67Z' fill='rgba(12,16,24,.5)'/%3E%3Cpath d='M1 34L17 38L25 49L39 52L47 63L58 66L67 79L82 82L99 93M25 49L22 60L13 67M39 52L50 41L63 38L71 24L69 1M67 79L63 99M50 41L45 29M82 82L89 70M63 38L77 45L86 41' stroke='rgba(255,255,255,.38)' stroke-width='1.3' transform='translate(1 1)'/%3E%3Cpath d='M1 34L17 38L25 49L39 52L47 63L58 66L67 79L82 82L99 93M25 49L22 60L13 67M39 52L50 41L63 38L71 24L69 1M67 79L63 99M50 41L45 29M82 82L89 70M63 38L77 45L86 41' stroke='rgba(12,16,24,.78)' stroke-width='2.3'/%3E%3C/svg%3E");box-shadow:inset 0 0 3.4cqi rgba(0,0,0,.35)}
.ch-crack.v1{transform:rotate(90deg)}.ch-crack.v2{transform:scaleX(-1)}.ch-crack.v3{transform:rotate(180deg)}
.ch-arrows{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.ch-side{display:flex;flex-direction:column;gap:14px;min-width:0}
.ch-panel{background:var(--ch-surface);border:1px solid var(--ch-line);border-radius:14px;padding:15px 17px;min-width:0}
.ch-panel h3{font-family:'Bricolage Grotesque','Segoe UI',system-ui,sans-serif;font-size:15px;font-weight:700;margin:0 0 10px}
.ch-panel.mission{border-color:color-mix(in srgb,var(--mission) 45%,var(--ch-line))}
.ch-panel.swap{border-color:color-mix(in srgb,var(--swap) 45%,var(--ch-line))}
.ch-turn{display:flex;align-items:center;gap:12px;font-family:'Bricolage Grotesque','Segoe UI',system-ui,sans-serif;font-size:21px;font-weight:700}
.ch-sw{width:20px;height:20px;border-radius:50%;flex:none;border:2px solid #18202d}
.ch-sw.w{background:var(--pw)}.ch-sw.b{background:var(--pb);border-color:var(--pb-edge)}
.ch-badge{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:3px 8px;border-radius:6px;background:var(--danger);color:#fff}
.ch-sub{color:var(--ch-muted);font-size:13.5px;margin:6px 0 0}
.ch-note{font-size:13.5px;border-radius:10px;padding:9px 12px;background:var(--ch-surface2);border:1px dashed var(--ch-line);margin:10px 0 0}
.ch-note.warn{border-color:var(--mission)}
.ch-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.ch-list li{display:flex;gap:10px;align-items:flex-start;font-size:14px}
.ch-k{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:5px;flex:none;margin-top:2px}
.ch-k.no{background:color-mix(in srgb,var(--danger) 18%,transparent);color:var(--danger)}
.ch-k.goal{background:color-mix(in srgb,var(--ok) 18%,transparent);color:var(--ok)}
.ch-k.mole{background:color-mix(in srgb,var(--imposter) 20%,transparent);color:var(--imposter)}
.ch-prog{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:12px;color:var(--mission);white-space:nowrap}
.ch-row{display:flex;flex-wrap:wrap;gap:8px}
.ch-btn{border-radius:10px;padding:9px 15px;font-weight:600;cursor:pointer;background:var(--ch-surface2);border:1px solid var(--ch-line);color:inherit;font:inherit;font-weight:600}
.ch-btn:hover{border-color:var(--ch-muted)}
.ch-btn:focus-visible{outline:3px solid var(--ch-accent);outline-offset:2px}
.ch-btn.primary{background:var(--ch-accent);color:var(--ch-accent-ink);border-color:var(--ch-accent)}
.ch-btn.imp{background:var(--imposter);border-color:var(--imposter);color:#fff}
.ch-btn.swp{background:var(--swap);border-color:var(--swap);color:#fff}
.ch-btn.danger{color:var(--danger)}
.ch-btn:disabled{opacity:.45;cursor:not-allowed}
.ch-pills{display:flex;gap:6px;align-items:center}
.ch-pill{width:12px;height:12px;border-radius:50%;border:2px solid var(--swap)}.ch-pill.on{background:var(--swap)}
.ch-hist{max-height:220px;overflow-y:auto;font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-size:13px;font-variant-numeric:tabular-nums;display:grid;grid-template-columns:auto 1fr 1fr;gap:2px 12px;align-content:start}
.ch-hist .n{color:var(--ch-muted)}.ch-hist .e{overflow-wrap:anywhere;justify-self:start;padding:1px 7px;border-radius:6px}
.ch-hist{position:relative}
.ch-hist button.e{font:inherit;color:inherit;background:none;border:0;text-align:left;cursor:pointer}.ch-hist button.e:hover{background:var(--ch-surface2)}
.ch-hist .e.now{background:color-mix(in srgb,var(--ch-accent) 26%,transparent);font-weight:600}
.ch-hist .flip{color:var(--imposter)}.ch-hist .swap{color:var(--swap)}.ch-hist .queen{color:var(--mission)}
.ch-blind{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.ch-blind input{font:600 16px 'JetBrains Mono',ui-monospace,Menlo,monospace;letter-spacing:.08em;width:140px;padding:9px 12px;border-radius:10px;border:1px solid var(--ch-line);background:var(--ch-surface2);color:inherit}
.ch-promo{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(236,239,243,.82);backdrop-filter:blur(8px);padding:16px}
.ch-promo>div{background:var(--ch-surface);border:1px solid var(--ch-line);border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:14px;width:min(420px,100%)}
.ch-promo .opts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.ch-promo .opts button{aspect-ratio:1;border-radius:12px;border:1px solid var(--ch-line);background:var(--sq-l);cursor:pointer;font-family:'Noto Sans Symbols 2','Segoe UI Symbol','DejaVu Sans',serif;font-size:44px;line-height:1}
.ch-reveal{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:620px){.ch-reveal{grid-template-columns:1fr}}
.ch-pc.ps-diagram{color:#1e2533;-webkit-text-stroke:0;filter:none}
.ch-pc.ps-diagram.w{color:#1e2533}
.ch-pc.ps-neon.w{color:transparent;-webkit-text-stroke:.45cqi #5fe8ff;filter:drop-shadow(0 0 .6cqi #5fe8ff)}
.ch-pc.ps-neon.b{color:transparent;-webkit-text-stroke:.45cqi #ff5fa8;filter:drop-shadow(0 0 .6cqi #ff5fa8)}
.ch-tok{position:relative;z-index:1;pointer-events:none;display:grid;place-items:center;width:1.55em;height:1.55em;border-radius:50%;
  font-family:'Bricolage Grotesque','Segoe UI',system-ui,sans-serif;font-weight:800;font-size:.55em;line-height:1;box-shadow:0 .3cqi .6cqi rgba(0,0,0,.35)}
.ch-tok.w{background:var(--pw);color:#1e2533;border:.35cqi solid #1e2533}
.ch-tok.b{background:#1a1f2b;color:#f2f4f7;border:.35cqi solid #c9d2de}
.ch-img{position:relative;z-index:1;width:92%;height:92%;pointer-events:none;user-select:none;-webkit-user-drag:none;transition:transform .12s;filter:drop-shadow(0 .25cqi .2cqi rgba(0,0,0,.25))}
.ch[data-board="green"]{--sq-l:#ebecd0;--sq-d:#739552;--last:rgba(245,246,130,.55);--sel:rgba(245,246,130,.75)}
.ch[data-board="wood"]{--sq-l:#f0d9b5;--sq-d:#b58863;--last:rgba(205,210,106,.55);--sel:rgba(205,210,106,.8)}
.ch.dark[data-board="green"]{--sq-l:#ebecd0;--sq-d:#739552}
.ch.dark[data-board="wood"]{--sq-l:#f0d9b5;--sq-d:#b58863}
.ch-men{position:absolute;inset:0;pointer-events:none;z-index:3}
.ch-board{position:relative}
.ch-cell.fog{background:repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1.2cqi,transparent 1.2cqi 2.4cqi),color-mix(in srgb,var(--sq) 32%,#39424f)}
.ch-cell.guard::before,.ch-cell.ice::before{content:"";position:absolute;inset:.5cqi;border-radius:22%;z-index:1;pointer-events:none}
.ch-cell.guard::before{border:.75cqi solid #f2c14e;box-shadow:0 0 1.6cqi #f2c14e}
.ch-cell.ice::before{background:rgba(120,205,255,.5);border:.4cqi solid #c9efff}
.ch-cell.tgt.aim::after{width:11cqi;height:11cqi;background:transparent;border:.8cqi solid var(--ch-accent);opacity:.9}
.ch-options{display:flex;flex-direction:column;gap:8px;margin:12px 0}
.ch-options button{padding:12px 14px;border-radius:11px;border:2px solid var(--ch-line);background:var(--ch-surface2);color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer}
.ch-options button:hover,.ch-options button:focus-visible{border-color:var(--ch-accent);outline:none}
.ch-hand{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ch-hand button{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:86px;padding:10px 4px;border-radius:11px;border:2px solid var(--ch-line);background:var(--ch-surface2);color:inherit;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.ch-hand button span{font-size:28px;line-height:1.1}
.ch-hand button:not(:disabled):hover,.ch-hand button[aria-pressed=true]{border-color:var(--ch-accent)}
.ch-hand button:disabled{opacity:.5;cursor:default}
.ch-hand button:focus-visible{outline:3px solid var(--ch-accent);outline-offset:1px}
.ch-tier{margin-left:6px;font-size:12.5px;color:var(--ch-muted)}
.ch-guess details{margin-top:12px;border-top:1px solid var(--ch-line);padding-top:10px}
.ch-guess summary{cursor:pointer;font-weight:600;font-size:14px}
.ch-guess select{width:100%;margin:10px 0;padding:9px 10px;border-radius:10px;border:1px solid var(--ch-line);background:var(--ch-surface2);color:inherit;font:inherit;font-size:14px}
.ch-hist .card{color:var(--ch-accent)}
.ch-man{position:absolute;left:0;top:0;width:12.5%;height:12.5%;display:grid;place-items:center;line-height:1;font-family:'Noto Sans Symbols 2','Segoe UI Symbol','DejaVu Sans',serif;font-size:10.4cqi;transition:transform .2s cubic-bezier(.3,.7,.3,1);will-change:transform}
.ch-man .ch-pc{display:block;line-height:1;transform:translateY(-.06em)}
.ch-man .ch-img{display:block;margin:auto}
.ch-man.sel .ch-pc{transform:translateY(-.1em) scale(1.08)}
.ch-man.sel .ch-img{transform:translateY(-3%) scale(1.07)}
.ch-man.beaten>*{transform:rotate(84deg);transition:transform .7s .25s cubic-bezier(.5,0,.8,.6);opacity:.85}
.ch-bar{display:flex;align-items:center;gap:11px;min-width:0;min-height:54px;padding:5px 8px 5px 6px;border-radius:12px;border:1px solid transparent;transition:background .2s,border-color .2s}
.ch-bar.on{background:var(--ch-surface);border-color:var(--ch-line)}
.ch-bar.won{border-color:var(--ch-accent);background:color-mix(in srgb,var(--ch-accent) 14%,var(--ch-surface))}
.ch-bar.out{opacity:.5}
.ch-faces{display:flex;flex:none}
.ch-faces>span{border-radius:50%;display:block;line-height:0}
.ch-faces>span+span{margin-left:-10px}
.ch-faces>.cur{outline:2px solid var(--ch-accent);z-index:1}
.ch-faces>span{position:relative}
.ch-react{position:absolute;left:62%;top:-10px;z-index:9;font-size:34px;line-height:1;animation:ch-react 3.4s ease-out both;pointer-events:none;filter:drop-shadow(0 3px 5px rgba(0,0,0,.4))}
@keyframes ch-react{0%{transform:scale(.2);opacity:0}9%{transform:scale(1.35);opacity:1}16%{transform:scale(1)}85%{opacity:1}100%{transform:translateY(-8px);opacity:0}}
.ch-score{padding:0 7px;border-radius:7px;background:var(--ch-surface2);border:1px solid var(--ch-line);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
.ch-cell.mine{touch-action:none;cursor:grab}
.ch-board.dragging,.ch-board.dragging .ch-cell{cursor:grabbing}
.ch-man.drag{transition:none;z-index:5}
.ch-man.drag>*{transform:scale(1.14)!important;filter:drop-shadow(0 6px 7px rgba(0,0,0,.4))}
.ch-cell.over{box-shadow:inset 0 0 0 .7cqi rgba(255,255,255,.85)}
.ch-who{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ch-names{display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;font-size:15px;line-height:1.25;color:var(--ch-muted)}
.ch-names>span{overflow-wrap:anywhere}
.ch-names>.cur{color:var(--color-fg);font-weight:600}
.ch-names em{font-style:normal;font-size:12px;color:var(--ch-accent)}
.ch.dark .ch-names>.cur{color:#e6eaf0}
.ch-side-dot{width:11px;height:11px;border-radius:50%;flex:none;border:1.5px solid var(--ch-muted)}
.ch-side-name{font-size:13px;color:var(--ch-muted)}
.ch-badge.off{background:var(--ch-muted);color:var(--ch-surface)}
.ch-spoils{display:flex;align-items:center;gap:8px;min-height:20px}
.ch-spoils b{font-size:13px;font-weight:600;color:var(--ch-muted);font-variant-numeric:tabular-nums}
.ch-captured{display:inline-flex;flex-wrap:wrap;gap:0 5px;vertical-align:middle}
.ch-captured>span{display:inline-flex}
.ch-captured img{width:25px;height:25px;margin-block:-2px;display:block}
.ch-captured img+img{margin-left:-14px}
.ch-captured img.b{filter:drop-shadow(0 0 .8px #fff) drop-shadow(0 0 .8px #fff)}
.ch:not(.dark) .ch-captured img.b{filter:none}
.ch-captured img.red{filter:url(#y3-red)}
.ch-time{flex:none;min-width:5.2ch;padding:6px 12px;border-radius:9px;text-align:right;font:600 21px/1.2 'JetBrains Mono',ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;background:var(--ch-surface2);color:var(--ch-muted)}
.ch-time.on{background:#f3f5f8;color:#18202d}
.ch:not(.dark) .ch-time.on{background:#18202d;color:#fff}
.ch-time.low,.ch:not(.dark) .ch-time.low{background:#c0392b;color:#fff}
.ch-void{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13.5px;color:var(--ch-muted)}
.ch-head{position:relative}
.ch-look>summary{list-style:none;user-select:none}
.ch-look>summary::-webkit-details-marker{display:none}
.ch-look[open]>summary{border-color:var(--ch-accent)}
.ch-look-pop{position:absolute;right:0;top:calc(100% + 8px);z-index:20;width:min(330px,calc(100vw - 28px));padding:4px 16px 16px;border-radius:14px;background:var(--ch-surface);border:1px solid var(--ch-line);box-shadow:0 18px 44px rgba(0,0,0,.35)}
.ch-look-pop h4{margin:13px 0 7px;font-size:13.5px;font-weight:600;color:var(--ch-muted)}
.ch-look-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ch-look-grid button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px 7px;border-radius:10px;border:2px solid var(--ch-line);background:var(--ch-surface2);color:inherit;font:inherit;font-size:13px;cursor:pointer}
.ch-look-grid button[aria-pressed=true]{border-color:var(--ch-accent)}
.ch-look-grid button:focus-visible{outline:3px solid var(--ch-accent);outline-offset:1px}
.ch-swatch{width:44px;height:44px;border-radius:6px;background:conic-gradient(var(--d) 25%,var(--l) 0 50%,var(--d) 0 75%,var(--l) 0) 0 0/50% 50%}
.ch-swatch.green{--l:#ebecd0;--d:#739552}.ch-swatch.slate{--l:#aeb8c6;--d:#4d6382}.ch-swatch.wood{--l:#f0d9b5;--d:#b58863}
.ch-sample{display:flex;align-items:center;justify-content:center;gap:4px;width:76px;height:38px;border-radius:6px;background:var(--sq-d);font-family:'Noto Sans Symbols 2','Segoe UI Symbol','DejaVu Sans',serif;font-size:29px;line-height:1}
.ch-sample .ch-pc{display:block;transform:translateY(.08em)}
.ch-sample .ch-img{width:32px;height:32px}
.ch-sample .ch-pc.w,.ch-sample .ch-pc.b{-webkit-text-stroke-width:1px}
.ch-sample .ch-tok{border-width:1.5px}
@keyframes ch-pulse{50%{filter:brightness(1.18)}}
@keyframes ch-fall{from{filter:brightness(3);transform:scale(1.12)}}
@media (prefers-reduced-motion:reduce){.ch *{transition:none!important;animation:none!important}}
`;
