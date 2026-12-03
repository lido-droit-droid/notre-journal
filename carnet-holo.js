// Le carnet dans le style du bloc-notes : verre holographique, chrome, violet, appareils translucides.
// Objets choisis par Lina (planches carnet-idees) : 01A capsule chromée, 02B distributeur de capsules, 03B globe de verre,
// 04A cartes de verre empilées, 05A avion de verre, 06B enregistreur (Teenage Engineering), 07B photos en hologramme,
// 08A timbres holographiques, 09B bulle chromée, 10A accordéon de verre.
const G = window.gsap
const $ = s => document.querySelector(s)
const css = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
:root{--paper:#ece8f7;--paper2:#ddd6f2;--ink:#1a1530;--red:#6b4dff;--blue:#2a1f5c;--mute:#6d6788;--vio:#6b4dff;--vio2:#b49bff;--chrome:linear-gradient(100deg,#4d4870 0%,#fff 18%,#8d88b0 32%,#f4f1ff 46%,#5f5a80 60%,#fff 76%,#6d6a86 100%)}
html,body{background:#e6e1f5!important}
body{font:15px/1.55 'Archivo',sans-serif;font-stretch:100%}
body::before{content:'';position:fixed;inset:-10%;z-index:-2;background:linear-gradient(125deg,#d9d5ee 0%,#efeaf9 25%,#c9c3ec 45%,#f6f3fc 60%,#d0cbe9 78%,#e3d9f6 100%);background-size:200% 200%;animation:hoBg 22s ease-in-out infinite alternate}
body::after{content:'';position:fixed;z-index:-1;width:60vw;height:60vw;left:-15vw;top:-10vw;border-radius:50%;background:radial-gradient(circle,rgba(155,140,255,.45),transparent 65%);filter:blur(40px);animation:hoBlob 18s ease-in-out infinite alternate;pointer-events:none}
@keyframes hoBg{to{background-position:100% 100%}}
@keyframes hoBlob{to{transform:translate(55vw,40vh) scale(1.2)}}
.top{background:linear-gradient(rgba(230,225,245,.9) 60%,rgba(230,225,245,0))}
.hero h1,.chap h2{font-family:'Archivo'!important;font-weight:900!important;font-stretch:125%;letter-spacing:-.045em;text-transform:uppercase;font-style:normal!important}
.hero h1{font-size:clamp(56px,10vw,180px)!important}
.hero h1 em{color:transparent;background:var(--chrome);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;animation:hoChrome 6s linear infinite;font-style:normal}
@keyframes hoChrome{to{background-position:-300% 0}}
.toc a b,.chap b{font:500 13px 'IBM Plex Mono'!important;color:var(--vio)!important}
.toc a{font:500 12px 'IBM Plex Mono';text-transform:uppercase;border-color:rgba(26,21,48,.12)}
.rub .n{font:900 clamp(60px,7vw,110px)/.8 'Archivo'!important;font-stretch:125%!important;-webkit-text-stroke:1.2px var(--vio)!important;opacity:.7!important}
.rub h3{font:900 clamp(28px,2.8vw,44px)/.92 'Archivo'!important;font-stretch:125%!important;text-transform:uppercase;letter-spacing:-.035em!important}
.rub .hd p{font:400 15px/1.5 'Archivo'}
.rub,.chap{border-color:rgba(26,21,48,.1)!important}
.seal{display:none!important}
.rub-ill,.hero-ill,.chap-ill{display:none!important}
.card{background:linear-gradient(150deg,rgba(255,255,255,.66),rgba(255,255,255,.3) 45%,rgba(255,255,255,.5))!important;border:1px solid rgba(255,255,255,.9);border-radius:24px!important;
  box-shadow:inset 0 1px 0 #fff,0 26px 60px -30px rgba(60,40,140,.45)!important;backdrop-filter:blur(20px) saturate(1.4);-webkit-backdrop-filter:blur(20px) saturate(1.4)}
.k,.media-note{font-family:'IBM Plex Mono'!important;text-transform:uppercase;font-size:11px!important;letter-spacing:.02em}
.t{background:rgba(255,255,255,.55)!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:14px!important;font-family:'Archivo'!important}
.b{font:700 11px 'IBM Plex Mono'!important;text-transform:uppercase;letter-spacing:.05em;border-radius:22px!important;border:1px solid rgba(255,255,255,.9)!important;
  background:linear-gradient(rgba(255,255,255,.9),rgba(228,220,255,.7))!important;color:var(--ink)!important;box-shadow:0 3px 0 rgba(120,95,210,.5),0 6px 12px rgba(60,40,140,.15)!important;transition:transform .08s,box-shadow .08s}
.b:active{transform:translateY(3px);box-shadow:0 0 0 rgba(120,95,210,.5)!important}
.b.red{background:linear-gradient(#8a6dff,#6b4dff)!important;color:#fff!important;border-color:#a891ff!important;box-shadow:0 3px 0 #4a2fd0,0 8px 18px rgba(107,77,255,.35)!important}
.seg button{font:500 11px 'IBM Plex Mono';text-transform:uppercase}
.seg button[aria-pressed=true]{background:var(--vio)!important;color:#fff!important}
/* objet de chaque rubrique */
.obj{position:relative;width:clamp(130px,12vw,180px);aspect-ratio:1;margin:8px 0 6px;perspective:700px}
/* 01 capsule chromée */
.o-cap .base,.o-cap .lid{position:absolute;left:12%;right:12%;background:linear-gradient(90deg,#6d6a86,#fff 22%,#9d98c0 40%,#f4f1ff 55%,#5f5a80 75%,#d9d5ee);box-shadow:0 14px 30px rgba(60,40,140,.3)}
.o-cap .base{bottom:14%;height:28%;border-radius:8px 8px 40% 40%/8px 8px 30% 30%}
.o-cap .base::before{content:'';position:absolute;left:8%;right:8%;top:-6px;height:12px;border-radius:50%;background:radial-gradient(ellipse,#2a1f5c,#120d26);box-shadow:inset 0 0 6px #b49bff}
.o-cap .lid{bottom:42%;height:40%;border-radius:50% 50% 8px 8px/70% 70% 8px 8px;animation:hoLid 4s ease-in-out infinite}
.o-cap .lcd{position:absolute;left:28%;right:28%;bottom:21%;height:13%;border-radius:4px;background:#0d0e10;color:#b49bff;font:700 10px/1 'IBM Plex Mono';display:grid;place-items:center;box-shadow:0 0 8px rgba(180,155,255,.6)}
@keyframes hoLid{0%,60%,100%{transform:translateY(0)}75%,90%{transform:translateY(-22%) rotate(-4deg)}}
/* 02 distributeur */
#jar{display:block!important;margin:6px 0 10px;width:200px!important;height:auto!important;background:none!important;border:0!important;box-shadow:none!important;transform-origin:50% 90%}
#jar .lid{display:none!important}
#jar .glass:empty{background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.95) 0 6%,transparent 24%),radial-gradient(circle at 28% 82%,rgba(255,154,230,.55) 0 19px,transparent 20px),radial-gradient(circle at 52% 86%,rgba(138,196,255,.55) 0 19px,transparent 20px),radial-gradient(circle at 74% 80%,rgba(180,155,255,.55) 0 19px,transparent 20px),radial-gradient(circle at 40% 66%,rgba(138,255,214,.5) 0 19px,transparent 20px),radial-gradient(circle at 63% 64%,rgba(255,226,138,.55) 0 19px,transparent 20px),linear-gradient(150deg,rgba(255,255,255,.55),rgba(220,210,255,.25))!important}
#jar .glass{position:relative!important;width:200px!important;height:190px!important;border-radius:50% 50% 18px 18px/60% 60% 18px 18px!important;overflow:hidden;
  background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.95) 0 6%,transparent 24%),linear-gradient(150deg,rgba(255,255,255,.55),rgba(220,210,255,.25))!important;border:2px solid rgba(255,255,255,.95)!important;box-shadow:inset 0 -10px 30px rgba(107,77,255,.25),0 20px 40px rgba(60,40,140,.25)!important;backdrop-filter:blur(6px)}
#jar .glass .p{width:40px!important;height:40px!important;border-radius:50%!important;border:1px solid rgba(255,255,255,.9);box-shadow:inset -6px -8px 12px rgba(0,0,0,.18),inset 6px 6px 10px rgba(255,255,255,.7)}
.gacha-base{position:relative;width:200px;height:96px;margin:-2px auto 0;border-radius:6px 6px 18px 18px;background:linear-gradient(160deg,rgba(214,200,255,.85),rgba(160,138,240,.6));border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 1px 0 #fff,0 18px 30px rgba(60,40,140,.25)}
.gacha-crank{position:absolute;left:24px;top:20px;width:52px;height:52px;border-radius:50%;background:linear-gradient(#fff,#e2dcf5);box-shadow:0 3px 0 rgba(120,95,210,.5),inset 0 1px 0 #fff}
.gacha-crank::before{content:'';position:absolute;left:50%;top:8px;bottom:8px;width:12px;margin-left:-6px;border-radius:6px;background:linear-gradient(90deg,#8a6dff,#6b4dff)}
.gacha-out{position:absolute;right:22px;top:24px;width:58px;height:46px;border-radius:10px;background:#1a1530;box-shadow:inset 0 4px 8px rgba(0,0,0,.6)}
.gacha-ball{position:absolute;width:34px;height:34px;border-radius:50%;z-index:3;background:linear-gradient(#ff9ae6 50%,rgba(255,255,255,.85) 50%);border:1px solid #fff;box-shadow:0 6px 12px rgba(60,40,140,.3)}
/* 03 globe */
.o-globe .s{position:absolute;inset:8%;border-radius:50%;overflow:hidden;
  background:radial-gradient(circle at 32% 28%,#fff 0 5%,transparent 22%),conic-gradient(from var(--hga,0deg) at 50% 50%,#c4a2ff,#8ac4ff,#8affd6,#ffe28a,#ff9ae6,#c4a2ff);box-shadow:inset -18px -22px 40px rgba(40,20,120,.45),inset 10px 10px 30px rgba(255,255,255,.6),0 20px 40px rgba(60,40,140,.3);animation:hoGlobe 14s linear infinite}
.o-globe .s::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent 48%,rgba(26,21,48,.55) 70%);transform:rotate(var(--term,20deg))}
@property --hga{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes hoGlobe{to{--hga:360deg}}
.o-globe i{position:absolute;width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff,0 0 20px #b49bff}
.o-globe span{position:absolute;font:500 9px 'IBM Plex Mono';color:var(--ink);white-space:nowrap}
/* 04 cartes de verre */
.o-cards div{position:absolute;left:18%;top:22%;width:64%;height:50%;border-radius:12px;border:1px solid rgba(255,255,255,.95);
  background:linear-gradient(150deg,rgba(255,255,255,.7),rgba(200,185,255,.35));box-shadow:0 10px 24px rgba(60,40,140,.25);transform-origin:50% 120%;animation:hoFan 5s ease-in-out infinite}
@keyframes hoFan{0%,100%{transform:rotate(calc(var(--i)*-4deg)) translateY(calc(var(--i)*-4px))}50%{transform:rotate(calc((var(--i) - 2)*14deg)) translateY(calc(var(--i)*-6px))}}
.place{background:linear-gradient(150deg,rgba(255,255,255,.7),rgba(255,255,255,.35))!important;border:1px solid rgba(255,255,255,.95)!important;border-radius:16px!important;box-shadow:0 10px 24px -14px rgba(60,40,140,.5);transition:transform .35s}
.place:hover{transform:translateY(-4px) rotateX(6deg)}
/* 05 avion de verre */
.o-plane svg{width:100%;height:100%;animation:hoFly 4s ease-in-out infinite;filter:drop-shadow(0 12px 18px rgba(60,40,140,.3))}
@keyframes hoFly{50%{transform:translate(8px,-12px) rotate(-6deg)}}
.flyer svg{filter:drop-shadow(0 8px 14px rgba(60,40,140,.35))}
.flyer::after{content:'';position:absolute;right:70%;top:45%;width:220px;height:6px;border-radius:3px;background:linear-gradient(90deg,transparent,#ff9ae6,#ffe28a,#8affd6,#8ac4ff,#c4a2ff);filter:blur(2px);opacity:.8}
/* 06 enregistreur */
.o-rec{border-radius:22px;background:linear-gradient(#f7f7f4,#e4e4df);box-shadow:inset 0 1px 0 #fff,0 18px 34px rgba(40,30,90,.25)}
.o-rec .reel{position:absolute;left:14%;top:12%;width:72%;aspect-ratio:1;border-radius:50%;background:conic-gradient(#d8d8d2 0 25%,#f2f2ee 0 50%,#d8d8d2 0 75%,#f2f2ee 0);box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 7px #ccc;animation:hoSpin 6s linear infinite}
.o-rec .reel::after{content:'';position:absolute;inset:38%;border-radius:50%;background:#1a1530}
.o-rec .dot{position:absolute;right:12%;bottom:8%;width:16px;height:16px;border-radius:50%;background:#ff5a1f;box-shadow:0 2px 0 #c63d0c}
body.rec-on .o-rec .reel{animation-duration:.8s}body.rec-on .o-rec .dot{box-shadow:0 0 12px #ff5a1f}
@keyframes hoSpin{to{transform:rotate(360deg)}}
.cass{filter:hue-rotate(220deg) saturate(.7)}
/* 07 hologrammes */
.o-holo{border-radius:14px;border:1px solid rgba(255,255,255,.95);background:linear-gradient(135deg,#1a1530,#2a1f5c);box-shadow:0 18px 34px rgba(60,40,140,.35);animation:hoTilt 6s ease-in-out infinite;transform-style:preserve-3d}
.o-holo::before{content:'';position:absolute;inset:14%;border-radius:8px;background:conic-gradient(from 0deg,#ff9ae6,#ffe28a,#8affd6,#8ac4ff,#c4a2ff,#ff9ae6);filter:blur(10px);opacity:.85;animation:hoSpin 8s linear infinite}
@keyframes hoTilt{50%{transform:rotateY(18deg) rotateX(-8deg)}}
.pol{position:relative;background:linear-gradient(150deg,rgba(255,255,255,.8),rgba(220,210,255,.5))!important;border:1px solid #fff;border-radius:10px!important;transform-style:preserve-3d;transition:transform .2s}
.pol::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:color-dodge;opacity:.55;
  background:linear-gradient(calc(var(--hx,.5)*180deg),transparent 20%,rgba(255,154,230,.6) 35%,rgba(138,255,214,.6) 50%,rgba(138,196,255,.6) 65%,transparent 80%)}
.pol .ph{border-radius:6px}
/* 08 timbres holographiques */
.o-stamp{border-radius:4px;background:radial-gradient(circle,transparent 5px,#fff 5.5px) -6px -6px/14px 14px;padding:10px;filter:drop-shadow(0 12px 20px rgba(60,40,140,.3));animation:hoTilt 5s ease-in-out infinite}
.o-stamp div{width:100%;height:100%;border-radius:2px;background:conic-gradient(from var(--hga,0deg),#c4a2ff,#8ac4ff,#8affd6,#ffe28a,#ff9ae6,#c4a2ff);animation:hoGlobe 6s linear infinite;display:grid;place-items:center;font:900 34px 'Archivo';color:rgba(255,255,255,.85)}
.album .slot{position:relative;overflow:hidden;border-radius:6px}
.album .slot img{position:relative;z-index:1}
.album .slot::after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;mix-blend-mode:color-dodge;opacity:.5;background:linear-gradient(115deg,transparent 25%,#ff9ae6 40%,#8affd6 50%,#8ac4ff 60%,transparent 75%);background-size:250% 100%;background-position:calc(var(--hx,.5)*200%) 0}
/* 09 bulle chromée */
.o-blob div{position:absolute;inset:12%;background:conic-gradient(from 40deg,#5f5a80,#fff,#8d88b0,#f4f1ff,#4d4870,#fff,#b49bff,#5f5a80);box-shadow:inset -10px -14px 24px rgba(26,21,48,.45),inset 8px 8px 18px rgba(255,255,255,.8),0 18px 34px rgba(60,40,140,.3);animation:hoMorph 7s ease-in-out infinite}
@keyframes hoMorph{0%,100%{border-radius:42% 58% 63% 37%/45% 41% 59% 55%;transform:rotate(0)}33%{border-radius:58% 42% 38% 62%/52% 60% 40% 48%;transform:rotate(60deg)}66%{border-radius:37% 63% 52% 48%/62% 38% 62% 38%;transform:rotate(-30deg)}}
#qText{font:900 clamp(22px,2.4vw,34px)/1.05 'Archivo'!important;font-stretch:115%!important;letter-spacing:-.02em}
/* 10 accordéon de verre */
.o-acc{display:flex;align-items:center;justify-content:center;gap:0}
.o-acc i{display:block;width:12%;height:70%;margin:0 -1px;border:1px solid rgba(255,255,255,.95);background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(180,155,255,.35));box-shadow:0 10px 20px rgba(60,40,140,.2);animation:hoAcc 3.6s ease-in-out infinite}
.o-acc i:nth-child(odd){transform:skewY(12deg);background:linear-gradient(90deg,rgba(200,185,255,.6),rgba(255,255,255,.8))}
.o-acc i:nth-child(even){transform:skewY(-12deg)}
@keyframes hoAcc{50%{width:4%}}
.strip{background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(220,210,255,.45))!important;border:1px solid #fff!important;border-radius:10px!important;box-shadow:0 8px 18px -10px rgba(60,40,140,.4)}

/* le carnet-livre (pages doubles) en verre */
:root{--grid:rgba(107,77,255,.08)!important}
.tpage,.tflip .f{background-color:rgba(248,246,255,.72)!important;backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3)}
.tpage.left{border-radius:22px 0 0 22px!important;box-shadow:inset -30px 0 40px -30px rgba(60,40,140,.25),inset 0 1px 0 #fff!important}
.tpage.right{border-radius:0 22px 22px 0!important;box-shadow:inset 30px 0 40px -30px rgba(60,40,140,.25),inset 0 1px 0 #fff!important}
.tpage::after{background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,rgba(196,180,255,.25) 50%,transparent 62%)!important;background-size:250% 100%!important;animation:hoShine 9s ease-in-out infinite}
@keyframes hoShine{0%,100%{background-position:120% 0}50%{background-position:-20% 0}}
.tspread{filter:drop-shadow(0 40px 50px rgba(60,40,140,.35))!important}
.tedge{background:repeating-linear-gradient(90deg,#f3f0ff 0 1px,#d9d2f3 1px 2px)!important}
.tspine{background:rgba(107,77,255,.2)!important}
.thead{font:500 9.5px 'IBM Plex Mono'!important;color:var(--mute)!important}
.tkanji{color:rgba(107,77,255,.1)!important;font-family:'Archivo'!important;font-weight:900!important}
.tpage .hd h3{font:900 clamp(26px,2.6vw,40px)/.95 'Archivo'!important;font-stretch:125%!important;text-transform:uppercase;letter-spacing:-.035em!important}
.tpage .hd p{font:400 16px/1.5 'Archivo'!important;color:#4a4570!important}
.tquote{font:500 11px 'IBM Plex Mono'!important;text-transform:uppercase;color:var(--vio)!important;border-color:rgba(107,77,255,.2)!important}
.tpop{display:none!important}
.tcover b{font-family:'Archivo'!important;font-weight:900!important;background:var(--chrome);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hoChrome 6s linear infinite}
.tcover i{font:900 26px 'Archivo'!important;font-stretch:125%;text-transform:uppercase;color:var(--vio)!important;letter-spacing:-.02em}
.tcover p{font-family:'Archivo'!important}
.tlist a{font:600 16px 'Archivo'!important;border-color:rgba(107,77,255,.18)!important}
.tlist a:hover{color:var(--vio)!important}.tlist b{font-family:'IBM Plex Mono'!important;color:var(--vio)!important}.tlist i{color:var(--vio2)!important}
.ttab{background:linear-gradient(180deg,hsl(calc(250 + var(--k,0)*6),80%,72%),hsl(calc(262 + var(--k,0)*6),75%,58%))!important;font:700 14px 'Archivo'!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}
.tcorner{background:linear-gradient(135deg,transparent 50%,rgba(220,210,255,.9) 50%)!important;font-family:'Archivo'!important}
.tcorner.prev{background:linear-gradient(225deg,transparent 50%,rgba(220,210,255,.9) 50%)!important}
.tpageno{font-family:'IBM Plex Mono'!important;color:rgba(26,21,48,.5)!important}
.tstamp{border-color:var(--vio)!important;color:var(--vio)!important;outline-color:rgba(248,246,255,.8)!important;box-shadow:0 0 0 8px rgba(107,77,255,.2)!important}
.tstamp b{font-family:'Archivo'!important;font-weight:900!important}
.top{color:var(--ink)!important}.top .clk b,.brand{color:var(--ink)!important}
.tbody .t{background:rgba(255,255,255,.6)!important}
.tbody,.tbody p,.tbody b,.tbody span:not(.k):not(.media-note),.tbody textarea,.tbody input,.tbody div:not(.k):not(.media-note):not(.empty),#moonN{font-family:'Archivo',sans-serif!important}
.tpage .obj{width:clamp(170px,15vw,230px);margin:4px 0 14px}
.empty{font:500 12px 'IBM Plex Mono'!important;text-transform:uppercase;color:var(--mute)!important}
`
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st)
const numberTabs = () => document.querySelectorAll('.ttab').forEach((t, i) => t.style.setProperty('--k', i)); numberTabs(); setTimeout(numberTabs, 1500); addEventListener('carnet-open', () => setTimeout(numberTabs, 800))

const OBJ = {
  capsule: '<div class="obj o-cap"><div class="base"></div><div class="lid"></div><div class="lcd" id="capLcd">00:00</div></div>',
  ciel: '<div class="obj o-globe"><div class="s"></div><i style="left:38%;top:34%"></i><span style="left:44%;top:30%" id="glP"></span><i style="left:70%;top:46%"></i><span style="left:52%;top:52%" id="glT"></span></div>',
  retour: '<div class="obj o-cards">' + [0, 1, 2, 3, 4].map(i => `<div style="--i:${i};animation-delay:${i * .06}s"></div>`).join('') + '</div>',
  avion: '<div class="obj o-plane"><svg viewBox="0 0 64 40"><defs><linearGradient id="gp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d9cfff"/><stop offset="1" stop-color="#9ad8ff"/></linearGradient><linearGradient id="gp2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c4a2ff"/><stop offset="1" stop-color="#ff9ae6"/></linearGradient></defs><path d="M2 20 L62 2 L40 38 L30 24 Z" fill="url(#gp1)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity=".92"/><path d="M62 2 L30 24 L26 34 Z" fill="url(#gp2)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity=".85"/></svg></div>',
  cassette: '<div class="obj o-rec"><div class="reel"></div><div class="dot"></div></div>',
  polaroid: '<div class="obj o-holo"></div>',
  timbres: '<div class="obj o-stamp"><div>切</div></div>',
  question: '<div class="obj o-blob"><div></div></div>',
  exquis: '<div class="obj o-acc">' + '<i></i>'.repeat(7) + '</div>'
}
for (const [id, html] of Object.entries(OBJ)) { const hd = document.querySelector(`#${id} .hd`); if (hd) hd.insertAdjacentHTML('afterbegin', html) }

/* 01 : la capsule se referme quand on la scelle, et l'écran compte jusqu'à la date choisie */
const capLcd = $('#capLcd')
const capTick = () => { const v = $('#capDate') && $('#capDate').value; if (!capLcd) return; if (!v) { capLcd.textContent = '— — —'; return } const d = Math.ceil((new Date(v) - Date.now()) / 864e5); capLcd.textContent = d > 0 ? 'J-' + d : 'PRÊTE' }
capTick(); $('#capDate') && $('#capDate').addEventListener('input', capTick)
$('#capGo') && $('#capGo').addEventListener('click', () => { const c = $('.o-cap'); if (!c || !$('#capText').value.trim()) return; G.timeline().to('.o-cap .lid', { y: -30, rotate: -8, duration: .3 }).to('.o-cap .lid', { y: 0, rotate: 0, duration: .25, ease: 'power4.in' }).to(c, { y: 6, duration: .06, yoyo: true, repeat: 1 }).to(c, { scaleY: .6, y: 40, opacity: 0, duration: .6, ease: 'power2.in', delay: .3 }).set(c, { clearProps: 'all' }).from(c, { opacity: 0, y: -20, duration: .5 }) }, true)

/* 02 : le bocal devient un distributeur de capsules */
const jarEl = $('#jar')
if (jarEl) {
  const bh = $('#bocal .hd'); bh && bh.insertBefore(jarEl, bh.querySelector('h3') || bh.firstChild)
  jarEl.insertAdjacentHTML('beforeend', '<div class="gacha-base"><div class="gacha-crank"></div><div class="gacha-out"></div></div>')
  const turn = () => {
    if ($('#jarShake').disabled) return
    G.fromTo('.gacha-crank', { rotate: 0 }, { rotate: 360, duration: 1, ease: 'power2.inOut' })
    const out = $('.gacha-out').getBoundingClientRect(), b = document.createElement('div'); b.className = 'gacha-ball'; document.body.appendChild(b)
    Object.assign(b.style, { position: 'fixed', left: out.left + 12 + 'px', top: out.top - 30 + 'px' })
    G.timeline({ delay: .9 }).fromTo(b, { y: 0, opacity: 0 }, { y: 36, opacity: 1, duration: .35, ease: 'bounce.out' }).to(b, { scale: 1.6, opacity: 0, duration: .4, delay: .2, onComplete: () => b.remove() })
  }
  $('#jarShake').addEventListener('click', turn, true); jarEl.addEventListener('click', turn, true)
}

/* 03 : le globe montre l'heure de nos deux villes ; la nuit avance avec l'heure de Paris */
const hm = tz => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date())
const glob = () => { const p = $('#glP'), t = $('#glT'); if (!p) return; p.textContent = 'PARIS ' + hm('Europe/Paris'); t.textContent = 'TOKYO ' + hm('Asia/Tokyo'); const h = new Date().getUTCHours() + new Date().getUTCMinutes() / 60; $('.o-globe .s').style.setProperty('--term', (h / 24 * 360 - 90) + 'deg') }
glob(); setInterval(glob, 30000)

/* 05 : l'avion envoyé devient un avion de verre */
const PLANE_GLASS = OBJ.avion.replace('<div class="obj o-plane">', '').replace(/<\/div>$/, '').replace(/gp1/g, 'gf1').replace(/gp2/g, 'gf2')
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('flyer')) n.innerHTML = PLANE_GLASS }))).observe(document.body, { childList: true })

/* 06 : la bobine tourne vite pendant l'enregistrement */
const recI = $('#caRecI')
if (recI) new MutationObserver(() => document.body.classList.toggle('rec-on', !recI.hidden)).observe(recI, { attributes: true, attributeFilter: ['hidden'] })

/* 07 et 08 : les reflets holographiques suivent la souris */
addEventListener('pointermove', e => {
  const t = e.target.closest && e.target.closest('.pol,.album .slot'); if (!t) return
  const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  t.style.setProperty('--hx', x.toFixed(3))
  if (t.classList.contains('pol') && e.buttons === 0) t.style.transform = `perspective(700px) rotateY(${(x - .5) * 18}deg) rotateX(${(.5 - y) * 14}deg)`
}, { passive: true })
addEventListener('pointerout', e => { const t = e.target.closest && e.target.closest('.pol'); if (t && !t.contains(e.relatedTarget)) t.style.transform = '' })

/* 09 : la bulle s'ouvre sur la question quand on arrive sur la rubrique */
const q = $('#qText')
if (q) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { G.fromTo('.o-blob div', { scale: .6 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1,.5)' }); G.fromTo(q, { clipPath: 'circle(0% at 10% 50%)' }, { clipPath: 'circle(150% at 10% 50%)', duration: 1.4, ease: 'power2.out', delay: .2 }); o.disconnect() } }), { threshold: .5 }).observe(q)

/* 10 : les bandes se déplient en accordéon */
new MutationObserver(() => { const s = document.querySelectorAll('#exBox .strip'); if (s.length && !s[0]._hx) { s.forEach(x => x._hx = 1); G.from(s, { scaleY: 0, rotateX: -80, transformOrigin: '50% 0', duration: .7, stagger: .08, ease: 'power3.out' }) } }).observe(document.getElementById('exBox') || document.body, { childList: true, subtree: true })

/* ===== Orbites : les 15 rubriques tournent autour d'un globe de verre (choix F de la planche carnet-formes) ===== */
const ocss = `
body.orb .hero,body.orb .chap,body.orb main>.rub,body.orb section.rub:not(.inpanel),body.orb .foot,body.orb .toc{display:none!important}
body.orb{overflow:hidden!important}
#orb{position:fixed;inset:0;z-index:3;display:none;overflow:hidden}
body.orb #orb{display:block}
#orb .rings{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#orb .rings ellipse{fill:none;stroke:rgba(107,77,255,.28);stroke-width:1.2}
#orb .core{position:absolute;left:50%;top:52%;width:var(--R);height:var(--R);margin:calc(var(--R)/-2) 0 0 calc(var(--R)/-2);border-radius:50%;z-index:50;pointer-events:none;
  background:radial-gradient(circle at 32% 28%,#fff 0 5%,transparent 22%),conic-gradient(from var(--hga,0deg),#c4a2ff,#8ac4ff,#8affd6,#ffe28a,#ff9ae6,#c4a2ff);animation:hoGlobe 18s linear infinite;
  box-shadow:inset -30px -40px 70px rgba(40,20,120,.5),inset 20px 20px 50px rgba(255,255,255,.6),0 40px 90px rgba(60,40,140,.35)}
#orb .title{position:absolute;left:24px;bottom:18px;z-index:60;font:900 clamp(44px,9vw,150px)/.8 'Archivo';font-stretch:125%;letter-spacing:-.045em;color:transparent;-webkit-text-stroke:1.4px rgba(26,21,48,.75);pointer-events:none}
#orb .hint{position:absolute;right:24px;bottom:22px;z-index:60;font:500 11px 'IBM Plex Mono';text-transform:uppercase;color:var(--mute)}
.oit{position:absolute;left:0;top:0;width:96px;margin:-48px 0 0 -48px;text-align:center;cursor:pointer;border:0;background:none;padding:0;color:var(--ink)}
.oit .ic{position:relative;width:76px;height:76px;margin:0 auto;border-radius:50%;display:grid;place-items:center;overflow:hidden;
  background:linear-gradient(150deg,rgba(255,255,255,.75),rgba(220,210,255,.35));border:1px solid rgba(255,255,255,.95);box-shadow:inset 0 1px 0 #fff,0 12px 26px rgba(60,40,140,.28);backdrop-filter:blur(10px)}
.oit .ic .obj,.oit .ic #jar{position:absolute;left:50%;top:50%;width:150px!important;margin:-75px 0 0 -75px;transform:scale(.42);pointer-events:none}
.oit .ic b{font:900 26px 'Archivo';color:var(--vio)}
.oit span{display:block;margin-top:6px;font:500 10px/1.2 'IBM Plex Mono';text-transform:uppercase;white-space:nowrap;opacity:0;transition:opacity .25s}
.oit:hover span,.oit:focus span{opacity:1}
.oit:hover .ic{box-shadow:inset 0 1px 0 #fff,0 0 0 3px rgba(107,77,255,.5),0 16px 30px rgba(60,40,140,.35)}
#opanel{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(230,225,245,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#opanel.on{display:flex}
#opanel .box{position:relative;width:min(1100px,94vw);max-height:86vh;overflow:auto;border-radius:28px;background:linear-gradient(150deg,rgba(255,255,255,.8),rgba(245,242,255,.6));border:1px solid #fff;box-shadow:0 40px 90px rgba(60,40,140,.35)}
#opanel .rub{display:grid!important;padding:34px!important;border:0!important}
#opanel .rub .hd{position:static!important}
#opanel .rv{opacity:1!important;transform:none!important}
#opanel .nav{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;padding:14px 18px;background:linear-gradient(rgba(248,246,255,.95),rgba(248,246,255,0));font:500 11px 'IBM Plex Mono';text-transform:uppercase}
#opanel .nav button{background:none;border:0;font:inherit;cursor:pointer;color:var(--ink)}
@media(max-width:860px){#opanel .rub{grid-template-columns:1fr!important}.oit{width:70px;margin:-35px 0 0 -35px}.oit .ic{width:56px;height:56px}.oit .ic .obj,.oit .ic #jar{transform:scale(.3)}}

/* astronomie : ciel profond, étoiles, planète centrale, traînées d'orbite */
body.orb::before{background:radial-gradient(ellipse 60% 50% at 70% 30%,rgba(120,70,255,.35),transparent 70%),radial-gradient(ellipse 50% 45% at 20% 80%,rgba(255,90,200,.18),transparent 70%),radial-gradient(ellipse at 50% 50%,#120a2e 0%,#07041a 60%,#030210 100%)!important;animation:none!important}
body.orb::after{display:none}
body.orb .top{background:none!important}
body.orb .top{background:none!important}
body.orb .top,body.orb .top a,body.orb .top .clk b,body.orb .brand{color:#ece8ff!important}
#orb .stars{position:absolute;inset:0;width:100%;height:100%}
#orb .core{background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.9) 0 3%,transparent 18%),radial-gradient(circle at 38% 36%,#b49bff 0%,#6b4dff 38%,#2a1670 70%,#0c0628 100%)!important;animation:none!important;
  box-shadow:inset -40px -50px 80px rgba(0,0,0,.75),0 0 60px 6px rgba(140,110,255,.55),0 0 160px 30px rgba(107,77,255,.25)!important}
#orb .core::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(from var(--hga,0deg),transparent,rgba(196,162,255,.35),transparent 30%,rgba(138,196,255,.3),transparent 60%);mix-blend-mode:screen;animation:hoGlobe 40s linear infinite}
#orb .core::after{content:'';position:absolute;left:-38%;right:-38%;top:44%;height:12%;border-radius:50%;border:2px solid rgba(220,210,255,.45);border-top-color:transparent;transform:rotate(-14deg);box-shadow:0 0 20px rgba(180,155,255,.35)}
#orb .rings ellipse{stroke:rgba(220,210,255,.22)!important;stroke-dasharray:2 6}
#orb .rings path{fill:none;stroke-linecap:round}
#orb .title{-webkit-text-stroke:1.2px rgba(236,232,255,.7)!important}
#orb .hint,#orb .hud{color:rgba(236,232,255,.6)!important}
#orb .hud{position:absolute;z-index:60;font:500 10px/1.6 'IBM Plex Mono';text-transform:uppercase;letter-spacing:.06em;pointer-events:none}
#orb .hud b{color:#fff;font-weight:500}
.oit{color:#ece8ff!important}
.oit .ic{background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.85),rgba(200,185,255,.35) 40%,rgba(40,20,110,.75) 100%)!important;border:1px solid rgba(255,255,255,.35)!important;
  box-shadow:inset -10px -12px 20px rgba(0,0,0,.55),0 0 18px rgba(160,130,255,.45)!important}
.oit .ic b{color:#fff!important;text-shadow:0 0 10px #b49bff}
.oit span{opacity:.75!important;font-size:9px!important}
.oit:hover span{opacity:1!important}
.oit:hover .ic{box-shadow:inset -10px -12px 20px rgba(0,0,0,.55),0 0 0 2px #fff,0 0 30px #b49bff!important}
`
const ost = document.createElement('style'); ost.textContent = ocss; document.head.appendChild(ost)
const SECS = [...document.querySelectorAll('section.rub')]
const KJ = { calendrier: '暦', pense: '想', bonnenuit: '夜', meteo: '天', sons: '音' }
let orbBuilt = false, items = [], spin = 0, hover = false, drag = null, cur = -1
function buildOrbit() {
  if (orbBuilt) return; orbBuilt = true
  const o = document.createElement('div'); o.id = 'orb'
  o.innerHTML = '<canvas class="stars"></canvas><div class="hud" style="left:24px;top:70px"><b>PARIS</b> 48°51′N 2°21′E<br><b>TOKYO</b> 35°41′N 139°41′E<br>9 712 KM</div><div class="hud" id="hudR" style="right:54px;top:132px;text-align:right"></div><svg class="rings"></svg><div class="core"></div><div class="title">CARNET</div><div class="hint">Clique sur un objet · fais glisser pour tourner</div>'
  document.body.appendChild(o)
  // champ d'étoiles qui scintillent, et une étoile filante de temps en temps
  const cv = o.querySelector('.stars'), g = cv.getContext('2d'); let ST = []
  const sizeStars = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ST = Array.from({ length: Math.round(innerWidth * innerHeight / 2600) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() ** 3 * 1.8 + .3, p: Math.random() * 6.28, v: .5 + Math.random() * 2 })) }
  sizeStars(); addEventListener('resize', sizeStars)
  let shoot = null
  const drawStars = t => { g.clearRect(0, 0, cv.width, cv.height); for (const s of ST) { g.globalAlpha = .35 + .65 * (.5 + .5 * Math.sin(t / 1000 * s.v + s.p)); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, s.r * devicePixelRatio, 0, 6.28); g.fill() }
    if (!shoot && Math.random() < .003) shoot = { x: Math.random() * cv.width * .7, y: Math.random() * cv.height * .4, t: 0 }
    if (shoot) { shoot.t += .02; const L = 160 * devicePixelRatio, x = shoot.x + shoot.t * 600 * devicePixelRatio, y = shoot.y + shoot.t * 260 * devicePixelRatio, gr = g.createLinearGradient(x - L, y - L * .43, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.globalAlpha = 1 - shoot.t; g.strokeStyle = gr; g.lineWidth = 1.5 * devicePixelRatio; g.beginPath(); g.moveTo(x - L, y - L * .43); g.lineTo(x, y); g.stroke(); if (shoot.t >= 1) shoot = null }
    g.globalAlpha = 1 }
  const hudR = o.querySelector('#hudR'), hm2 = tz => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date())
  const lunar = () => { const d = (Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5, p = ((d % 29.530588) + 29.530588) % 29.530588; return Math.round((1 - Math.cos(p / 29.530588 * 2 * Math.PI)) / 2 * 100) }
  const hud = () => { hudR.innerHTML = `<b>15 OBJETS</b> EN ORBITE<br>PARIS ${hm2('Europe/Paris')} · TOKYO ${hm2('Asia/Tokyo')}<br>LUNE ÉCLAIRÉE À ${lunar()} %` }
  hud(); setInterval(hud, 30000)
  const pn = document.createElement('div'); pn.id = 'opanel'; pn.innerHTML = '<div class="box"><div class="nav"><button type="button" class="pv">← PRÉCÉDENT</button><button type="button" class="cl">FERMER ×</button><button type="button" class="nx">SUIVANT →</button></div><div class="slot"></div></div>'
  document.body.appendChild(pn)
  pn.querySelector('.cl').onclick = closePanel; pn.querySelector('.pv').onclick = () => openPanel((cur + SECS.length - 1) % SECS.length); pn.querySelector('.nx').onclick = () => openPanel((cur + 1) % SECS.length)
  pn.addEventListener('click', e => { if (e.target === pn) closePanel() })
  SECS.forEach((sec, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'oit'; b.setAttribute('aria-label', sec.querySelector('h3').textContent)
    const ic = document.createElement('div'); ic.className = 'ic'
    const ob = sec.querySelector('.hd .obj, .hd #jar')
    if (ob) { const c = ob.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); ic.appendChild(c) }
    else ic.innerHTML = `<b>${KJ[sec.id] || '・'}</b>`
    const lb = document.createElement('span'); lb.textContent = sec.querySelector('.n').textContent + ' ' + sec.querySelector('h3').textContent
    b.append(ic, lb); b.onclick = () => { if (!drag || !drag.moved) openPanel(i) }
    b.onmouseenter = () => hover = true; b.onmouseleave = () => hover = false
    o.appendChild(b); items.push(b)
  })
  o.addEventListener('pointerdown', e => { drag = { x: e.clientX, s: spin, moved: false } })
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; spin = drag.s + dx * .006 })
  addEventListener('pointerup', () => setTimeout(() => drag = null, 0))
  let last = performance.now()
  const RINGS = [{ k: .62, tilt: 72, rot: -14, n: 5 }, { k: .86, tilt: 76, rot: 10, n: 5 }, { k: 1.1, tilt: 70, rot: -4, n: 5 }]
  const frame = t => {
    const dt = Math.min(50, t - last); last = t
    if (!hover && !drag && !document.getElementById('opanel').classList.contains('on')) spin += dt * .00012
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H * .52, R = Math.min(W * .5, H * .62)
    o.style.setProperty('--R', R * (document.querySelector('#orb .core.earth') ? .5 : .42) + 'px')
    drawStars(t)
    let svg = ''
    let idx = 0
    RINGS.forEach((rg, ri) => {
      const rx = R * rg.k, ry = rx * Math.cos(rg.tilt * Math.PI / 180), rr = rg.rot * Math.PI / 180
      svg += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rg.rot} ${cx} ${cy})"/>`
      for (let j = 0; j < rg.n; j++, idx++) {
        const it = items[idx]; if (!it) continue
        const a = spin * (ri % 2 ? -1 : 1) * (1 + ri * .25) + j / rg.n * Math.PI * 2 + ri
        const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry, z = Math.sin(a)
        const x = cx + x0 * Math.cos(rr) - y0 * Math.sin(rr), y = cy + x0 * Math.sin(rr) + y0 * Math.cos(rr)
        const s = .72 + (z + 1) * .2
        it.style.transform = `translate(${x}px,${y}px) scale(${s.toFixed(3)})`
        it.style.zIndex = z > 0 ? 60 + Math.round(z * 20) : 10 + Math.round((z + 1) * 20)
        it.style.opacity = (.55 + (z + 1) * .225).toFixed(2)
        // traînée lumineuse derrière chaque objet, le long de son orbite
        const dir = ri % 2 ? 1 : -1, pts = []
        for (let q = 0; q <= 8; q++) { const b = a + dir * q * .05, xx = Math.cos(b) * rx, yy = Math.sin(b) * ry; pts.push([cx + xx * Math.cos(rr) - yy * Math.sin(rr), cy + xx * Math.sin(rr) + yy * Math.cos(rr)]) }
        for (let q = 0; q < 8; q++) svg += `<path d="M${pts[q][0].toFixed(1)} ${pts[q][1].toFixed(1)}L${pts[q + 1][0].toFixed(1)} ${pts[q + 1][1].toFixed(1)}" stroke="rgba(200,180,255,${(.55 * (1 - q / 8)).toFixed(2)})" stroke-width="${(2.6 * (1 - q / 8) + .4).toFixed(2)}"/>`
      }
    })
    o.querySelector('.rings').innerHTML = svg
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  G.from(items, { opacity: 0, scale: 0, duration: .8, stagger: .05, ease: 'back.out(2)', delay: .3 })
}
let home = null
function openPanel(i) {
  closeSlot(); cur = i; const sec = SECS[i], pn = document.getElementById('opanel')
  home = { sec, parent: sec.parentNode, next: sec.nextSibling }
  sec.classList.add('inpanel'); pn.querySelector('.slot').appendChild(sec); pn.classList.add('on'); pn.querySelector('.box').scrollTop = 0
  history.replaceState(null, '', '#' + sec.id)
  G.fromTo(pn.querySelector('.box'), { scale: .85, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: .5, ease: 'power3.out' })
}
function closeSlot() { if (!home) return; home.sec.classList.remove('inpanel'); home.parent.insertBefore(home.sec, home.next); home = null }
function closePanel() { const pn = document.getElementById('opanel'); G.to(pn.querySelector('.box'), { scale: .9, opacity: 0, duration: .3, onComplete: () => { pn.classList.remove('on'); closeSlot(); history.replaceState(null, '', location.pathname + location.search) } }) }
addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('opanel')?.classList.contains('on')) closePanel() })
window.__orbit = () => {
  buildOrbit(); document.body.classList.add('orb')
  const h = location.hash.slice(1), i = SECS.findIndex(s => s.id === h); if (i >= 0) setTimeout(() => openPanel(i), 600)
}
if (window.__orbitWanted || !document.body.classList.contains('inroom')) window.__orbit()

/* ===== La vraie Terre de l'accueil au centre des orbites (même textures, même soleil de maintenant, fil rouge Paris–Tokyo) ===== */
const ecss = `
#orb .core.earth{background:none!important;box-shadow:none!important;border-radius:0!important;animation:none!important}
#orb .core.earth::before,#orb .core.earth::after{display:none!important}
#orb .core canvas{position:absolute;left:-25%;top:-25%;width:150%!important;height:150%!important}
#orb .core{transform-origin:50% 50%}
#orb .oit,#orb .rings{transition:opacity 1.2s}
#orb.intro .oit,#orb.intro .rings{opacity:0!important}
`
{ const e = document.createElement('style'); e.textContent = ecss; document.head.appendChild(e) }
async function earthCore() {
  const core = document.querySelector('#orb .core'); if (!core || core.dataset.e) return; core.dataset.e = 1
  let THREE; try { THREE = await import('three') } catch (e) { return }
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setClearColor(0, 0)
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 0, 1.5 / Math.tan(15 * Math.PI / 180))
  const ll = (lat, lon, r = 1) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)) }
  const sunDir = (d = new Date()) => { const N = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, decl = 23.44 * Math.sin(2 * Math.PI * (284 + N) / 365), h = d.getUTCHours() + d.getUTCMinutes() / 60; return ll(decl, (12 - h) * 15).normalize() }
  const TL = new THREE.TextureLoader(), load = u => new Promise(r => TL.load(u, r, undefined, () => r(null)))
  const [day, night, brc] = await Promise.all(['tex/earth_day_4096.jpg', 'tex/earth_night_4096.jpg', 'tex/earth_bump_roughness_clouds_4096.jpg'].map(load))
  if (!day) return
  for (const t of [day, night]) if (t) t.colorSpace = THREE.SRGBColorSpace
  const spinG = new THREE.Group(), earth = new THREE.Group(); S.add(spinG); spinG.add(earth); spinG.rotation.x = .25
  const mat = new THREE.ShaderMaterial({
    uniforms: { day: { value: day }, night: { value: night }, brc: { value: brc }, sun: { value: new THREE.Vector3(1, 0, 0) }, cloudShift: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D day,night,brc; uniform vec3 sun; uniform float cloudShift; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float ndl=dot(n,sun); float dayAmt=smoothstep(-.15,.3,ndl);
      vec3 d=texture2D(day,vUv).rgb; vec3 ni=texture2D(night,vUv).rgb; vec4 b=texture2D(brc,vUv); float cl=texture2D(brc,vUv+vec2(cloudShift,0.)).b; float ocean=1.-smoothstep(.2,.55,b.g);
      vec3 col=d*(.05+1.1*max(ndl,0.)); vec3 h=normalize(sun+v); col+=vec3(1.,.93,.8)*pow(max(dot(n,h),0.),70.)*ocean*dayAmt;
      col=mix(ni*vec3(1.8,1.35,.9)*1.5,col,dayAmt); col=mix(col,vec3(1.)*(.04+.96*smoothstep(-.12,.4,ndl)),cl*.9);
      float fres=pow(1.-max(dot(n,v),0.),3.); vec3 atm=mix(vec3(.45,.5,1.),vec3(.8,.5,1.),smoothstep(.35,0.,abs(ndl)))*smoothstep(-.3,.3,ndl); col+=atm*fres*1.3;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }` })
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(1, 160, 110), mat))
  const atmoMat = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sun: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform vec3 sun; varying vec3 vN; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float f=pow(max(0.,.74+dot(vN,v)),5.); float l=.25+.75*smoothstep(-.5,.4,dot(vN,sun)); vec3 c=vec3(.5,.5,1.)*f*l; gl_FragColor=vec4(c,clamp(max(c.r,c.b),0.,1.)); }' })
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(1.08, 96, 64), atmoMat))
  // fil rouge et nos deux villes
  const P = ll(48.8566, 2.3522), T = ll(35.6762, 139.6503)
  const arc = t => { const a = P.clone().normalize(), b = T.clone().normalize(), om = Math.acos(a.dot(b)), s = Math.sin(om); return a.multiplyScalar(Math.sin((1 - t) * om) / s).add(b.multiplyScalar(Math.sin(t * om) / s)).multiplyScalar(1 + .26 * Math.sin(Math.PI * t)) }
  const pts = []; for (let i = 0; i <= 160; i++) pts.push(arc(i / 160))
  const curve = new THREE.CatmullRomCurve3(pts)
  earth.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 300, .006, 8), new THREE.MeshBasicMaterial({ color: '#ff2a3a' })))
  earth.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 300, .018, 8), new THREE.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false })))
  for (const [p, c] of [[P, '#ffffff'], [T, '#ff3b2f']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.012, 16, 12), new THREE.MeshBasicMaterial({ color: c })); m.position.copy(p.clone().multiplyScalar(1.004)); earth.add(m) }
  // Paris et Tokyo face à nous au départ
  earth.quaternion.setFromUnitVectors(arc(.5).normalize(), new THREE.Vector3(0, 0, 1))
  core.classList.add('earth'); core.appendChild(R.domElement)
  const size = () => { const w = core.clientWidth * 1.5; R.setSize(w, w, false); cam.aspect = 1; cam.updateProjectionMatrix() }
  size(); addEventListener('resize', size); new ResizeObserver(size).observe(core)
  const q = new THREE.Quaternion(), sw = new THREE.Vector3()
  const loop = () => {
    spinG.rotation.y += .0007; mat.uniforms.cloudShift.value += .00002
    earth.getWorldQuaternion(q); sw.copy(sunDir()).applyQuaternion(q); mat.uniforms.sun.value.copy(sw); atmoMat.uniforms.sun.value.copy(sw)
    R.render(S, cam); requestAnimationFrame(loop)
  }
  loop()
  // on arrive de l'accueil : la Terre remplit l'écran, puis la caméra recule dans l'espace
  const ob = document.getElementById('orb'); ob.classList.add('intro'); setTimeout(() => ob.classList.remove('intro'), 1900)
  G.fromTo(core, { scale: 5.5 }, { scale: 1, duration: 2.6, ease: 'power3.inOut' })
  G.fromTo('#orb .rings,#orb .oit,#orb .hud,#orb .title', { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 1.6, stagger: .02 })
}
const _orb = window.__orbit
window.__orbit = () => { _orb(); earthCore() }
if (document.body.classList.contains('orb')) earthCore()
