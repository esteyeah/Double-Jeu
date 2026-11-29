/** Décor de Platine : un salon d'écoute de nuit, néons ambrés et magenta, pochettes colorées par décennie. */
export const VINYL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&family=DM+Mono:wght@500&display=swap');
.vy{--bg:#0e0b16;--panel:rgba(26,20,38,.78);--panel2:rgba(38,30,54,.9);--line:rgba(255,226,190,.14);--fg:#f6efe6;--muted:#b3a6b8;
  --amber:#ffb547;--pink:#ff4f9a;--cyan:#55e0d0;--ok:#62d98f;--bad:#ff6a5f;--ink:#1a1006;
  position:relative;min-height:100dvh;color:var(--fg);font-family:'DM Sans',system-ui,sans-serif;font-size:15px;line-height:1.45;
  background:radial-gradient(60% 45% at 85% 0%,rgba(255,79,154,.18),transparent 70%),radial-gradient(55% 45% at 5% 15%,rgba(255,181,71,.16),transparent 70%),radial-gradient(80% 60% at 50% 110%,rgba(85,224,208,.08),transparent 70%),var(--bg);
  overflow:hidden;overflow:clip;isolation:isolate;color-scheme:dark}
.vy::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.5;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 2px,transparent 2px 7px)}
.vy *{box-sizing:border-box}
.vy.plain{--bg:var(--color-bg,#0b0d14);--panel:var(--color-surface,#141824);--panel2:var(--color-surface-2,#1b2030);--line:var(--color-line,#2a3142);
  --fg:var(--color-fg,#e8ecf4);--muted:var(--color-muted,#9aa3b5);--amber:var(--color-accent,#8b9dff);--pink:var(--color-accent,#8b9dff);--ink:#0b0d14;
  min-height:0;background:none;overflow:visible}
.vy.plain::before{display:none}
.vy.plain .vy-btn,.vy.plain .vy-play{background:var(--amber);box-shadow:none}
.vy.plain .vy-btn.ghost{background:transparent}
.vy.plain .vy-slot.pick{border-color:var(--line)}
.vy-wrap{max-width:1180px;margin:0 auto;padding:4.4rem 14px 7rem}
.vy.plain .vy-wrap{padding:0 0 6rem}
.vy-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-bottom:14px}
.vy-logo{display:flex;align-items:center;gap:10px;font-family:'Unbounded',system-ui,sans-serif;font-weight:800;font-size:1.7rem;letter-spacing:-.02em}
.vy-logo b{background:linear-gradient(90deg,var(--amber),var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent}
.vy.plain .vy-logo{display:none}
.vy-chips{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
.vy-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--muted)}
.vy-chip strong{color:var(--fg)}
.vy-players{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin-bottom:14px;scrollbar-width:thin}
.vy-pl{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;min-width:128px;padding:9px 12px;border-radius:16px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;text-align:left;cursor:pointer;transition:border-color .2s,transform .2s}
.vy-pl:hover{border-color:rgba(255,181,71,.45)}
.vy-pl.is-active{border-color:var(--amber);box-shadow:0 0 0 1px var(--amber),0 8px 30px rgba(255,181,71,.18)}
.vy-pl.is-focus{background:var(--panel2)}
.vy-pl-name{display:flex;align-items:center;gap:6px;font-weight:700;white-space:nowrap}
.vy-pl-name i{font-style:normal;font-size:11px;font-weight:700;color:var(--ink);background:var(--amber);border-radius:99px;padding:1px 7px}
.vy-pl-bar{display:flex;gap:3px}
.vy-pl-bar span{width:9px;height:9px;border-radius:3px;background:rgba(255,255,255,.12)}
.vy-pl-bar span.on{background:linear-gradient(135deg,var(--amber),var(--pink))}
.vy-pl-meta{font-size:12px;color:var(--muted)}
.vy-main{display:grid;grid-template-columns:minmax(260px,330px) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:820px){.vy-main{grid-template-columns:minmax(0,1fr)}}
.vy-panel{border:1px solid var(--line);background:var(--panel);border-radius:22px;padding:16px;backdrop-filter:blur(10px)}
.vy-deck{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.vy-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--amber)}
.vy-disc{position:relative;width:min(230px,62vw);aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle,#1b1b1f 0 31%,transparent 31.5%),repeating-radial-gradient(circle,#121214 0 2px,#1c1c21 2px 4px);
  box-shadow:0 20px 50px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,255,255,.04)}
.vy-disc::after{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 30deg,transparent 0 12%,rgba(255,255,255,.09) 16%,transparent 22% 60%,rgba(255,255,255,.06) 64%,transparent 70%)}
.vy-disc.spin{animation:vy-spin 1.8s linear infinite}
@keyframes vy-spin{to{transform:rotate(360deg)}}
.vy-label{position:absolute;inset:32%;border-radius:50%;display:grid;place-items:center;padding:6px;
  background:radial-gradient(circle,#0e0b16 0 7%,transparent 7.5%),linear-gradient(135deg,var(--amber),var(--pink));color:var(--ink);
  font-family:'Unbounded',system-ui,sans-serif;font-weight:800;font-size:clamp(14px,4.5vw,26px);line-height:1.05;overflow:hidden}
.vy-label .yr{font-size:clamp(13px,3.4vw,18px)}
.vy-label small{display:block;font-family:'DM Sans',sans-serif;font-weight:700;font-size:9px;line-height:1.15}
.vy-play{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:99px;padding:11px 20px;font:inherit;font-weight:700;cursor:pointer;
  color:var(--ink);background:linear-gradient(90deg,var(--amber),#ffd28a);box-shadow:0 10px 30px rgba(255,181,71,.25)}
.vy-play:disabled{opacity:.6;cursor:default}
.vy-hint{font-size:13px;color:var(--muted)}
.vy-shown{font-weight:700;font-size:1.05rem}
.vy-shown span{display:block;font-weight:400;font-size:.9rem;color:var(--muted)}
.vy-reveal{width:100%;border-radius:18px;padding:14px;background:linear-gradient(160deg,rgba(255,181,71,.14),rgba(255,79,154,.1));border:1px solid rgba(255,181,71,.35);animation:vy-pop .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes vy-pop{from{transform:scale(.85);opacity:0}}
.vy-year{font-family:'Unbounded',system-ui,sans-serif;font-weight:800;font-size:3rem;line-height:1;background:linear-gradient(90deg,var(--amber),var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent}
.vy-verdict{margin-top:8px;font-weight:700}
.vy-verdict.ok{color:var(--ok)}.vy-verdict.bad{color:var(--bad)}
.vy-line-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:10px}
.vy-line-head h2{margin:0;font-family:'Unbounded',system-ui,sans-serif;font-weight:600;font-size:1.05rem}
.vy.plain .vy-line-head h2{font-family:inherit;font-weight:700}
.vy-line{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px 0}
.vy-card{position:relative;width:118px;min-height:132px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:10px;border-radius:14px;
  background:linear-gradient(165deg,var(--dc,#555) 0 34%,rgba(18,14,26,.96) 34%);border:1px solid rgba(255,255,255,.1);box-shadow:0 8px 20px rgba(0,0,0,.35)}
.vy.plain .vy-card{background:linear-gradient(180deg,var(--dc,#555) 0 6px,var(--panel2) 6px)}
.vy-card .y{font-family:'DM Mono',ui-monospace,monospace;font-weight:500;font-size:1.45rem;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.35)}
.vy.plain .vy-card .y{color:var(--fg);text-shadow:none}
.vy-card .t{display:block;font-weight:700;font-size:12.5px;line-height:1.2}
.vy-card .a{display:block;margin-top:3px;font-size:11.5px;color:var(--muted);line-height:1.2}
.vy-card.is-new{animation:vy-pop .5s cubic-bezier(.2,1.4,.4,1);box-shadow:0 0 0 2px var(--amber),0 10px 30px rgba(255,181,71,.35)}
.vy-card.mystery{--dc:var(--pink);display:grid;place-items:center;text-align:center;background:linear-gradient(160deg,rgba(255,79,154,.35),rgba(255,181,71,.25));border:2px dashed rgba(255,255,255,.55)}
.vy-card.mystery .q{font-family:'Unbounded',system-ui,sans-serif;font-weight:800;font-size:2rem}
.vy-card.mystery.ghost{opacity:.85;animation:vy-pulse 1.4s ease-in-out infinite}
@keyframes vy-pulse{50%{transform:translateY(-3px)}}
.vy-slot{position:relative;align-self:stretch;width:22px;margin:0 1px;border:0;border-radius:10px;background:transparent;padding:0;font:inherit;color:var(--fg)}
.vy-slot.pick{width:40px;cursor:pointer;background:rgba(255,255,255,.04);border:1.5px dashed rgba(255,181,71,.45);margin:0 4px}
.vy-slot.pick:hover{background:rgba(255,181,71,.16)}
.vy-slot.pick::after{content:'+';position:absolute;inset:0;display:grid;place-items:center;font-size:20px;font-weight:700;color:var(--amber)}
.vy-slot.taken{width:40px;margin:0 4px;border:1.5px solid var(--cyan);background:rgba(85,224,208,.1)}
.vy-slot .who{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);white-space:nowrap;font-size:11px;font-weight:700;color:var(--cyan)}
.vy-slot.taken.good{border-color:var(--ok);background:rgba(98,217,143,.14)}
.vy-slot.taken.good .who{color:var(--ok)}
.vy-empty{color:var(--muted);font-size:13px;padding:10px 0}
.vy-act{position:sticky;bottom:12px;z-index:5;margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:20px;
  border:1px solid rgba(255,181,71,.35);background:rgba(20,15,30,.92);backdrop-filter:blur(12px);box-shadow:0 20px 50px rgba(0,0,0,.5)}
.vy.plain .vy-act{background:var(--panel2);border-color:var(--line)}
.vy-act p{margin:0;flex:1 1 240px;font-weight:600}
.vy-act p small{display:block;font-weight:400;color:var(--muted)}
.vy-btn{border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer;color:var(--ink);background:linear-gradient(90deg,var(--amber),#ffd28a)}
.vy-btn:disabled{opacity:.45;cursor:default}
.vy-btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.vy-year-in{width:110px;border-radius:12px;border:1px solid var(--line);background:rgba(0,0,0,.25);color:var(--fg);font:inherit;font-family:'DM Mono',monospace;padding:10px 12px}
.vy-tokens{display:inline-flex;gap:3px;vertical-align:middle}
.vy-tokens span{width:10px;height:10px;border-radius:50%;background:var(--cyan);box-shadow:0 0 8px rgba(85,224,208,.6)}
.vy-err{color:var(--bad);font-size:13px}
`;

/** Couleur de pochette par décennie : la frise se lit d'un coup d'œil. */
export function decadeColor(year: number): string {
  const d = Math.floor(year / 10) * 10;
  const map: Record<number, string> = {
    1940: '#8d6e63',
    1950: '#c0392b',
    1960: '#e67e22',
    1970: '#d4ac0d',
    1980: '#e84393',
    1990: '#8e44ad',
    2000: '#2e86de',
    2010: '#16a085',
    2020: '#27ae60',
  };
  return map[d] ?? '#7f8c8d';
}
