// The game engine: one clock, scoring, sound and the frame every game plays in.
// A game draws on an SVG board 360 wide and 440 tall and talks to the context object `c`.
{
const {SK,INK}=Art,W=360,H=440;
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const G=[];                       // every game, in the order the list shows them

// sound: short tones made on the fly, no files
const Snd={on:true,ac:null,
 wake(){if(!this.on)return;try{this.ac??=new (window.AudioContext||window.webkitAudioContext)();if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})}catch{}},
 tone(f,t=.12,type='sine',v=.13,d=0){const a=this.ac;if(!this.on||!a||a.state!=='running')return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(g).connect(a.destination);o.start(s);o.stop(s+t+.02)},
 good(m){this.tone([523,587,659,784,880][m-1],.16,'triangle',.16)},bad(){this.tone(170,.22,'sawtooth',.07)},tick(){this.tone(740,.05,'square',.03)},
 go(){this.tone(880,.25,'triangle',.16)},end(){[523,659,784,1047].forEach((f,i)=>this.tone(f,.28,'triangle',.13,i*.09))}};

let cur=null;                     // the running game, if any
function play(g,rank,host,done){
 stop();
 const k=SK[g.skill];
 host.innerHTML=`<section class="play" data-g="${g.id}" style="--k:${k.k};--d:${k.d};--l:${k.l};--on:${k.on}">
  <div class="hud"><button class="rnd" id="pause" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
   <div class="meter" aria-hidden="true"><i></i></div><span class="left" id="left"></span><span class="mult" id="mult">x1</span><b class="pts" id="pts" aria-label="Score">0</b></div>
  <div class="stage"><svg id="board" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="${g.name}"><g id="b"></g><g id="fx"></g></svg></div>
  <p class="sr" id="say" aria-live="polite"></p><div class="over" id="over" hidden></div></section>`;
 const q=s=>host.querySelector(s),svg=q('#board'),b=q('#b'),fx=q('#fx'),over=q('#over');
 let clock=0,timers=[],frames=[],last=0,raf=0,paused=true,ended=false,keys={},T=g.secs*1000,round=0,cleanup=[];
 const c={g,el:b,svg,W,H,INK,k,score:0,right:0,wrong:0,run:0,best:0,mult:1,lv:Math.min(6,Math.floor(rank*.9)),rank,base:50,auto:4,ans:{},
  now:()=>clock,
  after(ms,fn){const t={at:clock+ms,fn};timers.push(t);return t},cancel(t){timers=timers.filter(x=>x!==t)},
  frame(fn){frames.push(fn);return()=>{frames=frames.filter(f=>f!==fn)}},
  // replace the board, or add to it, and get the new element back
  draw(html){b.innerHTML=html;return b},
  add(html,to=b){const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=html;to.appendChild(e);return e},
  tap(e,fn,label){e.classList.add('tap');e.setAttribute('role','button');e.setAttribute('tabindex','0');if(label)e.setAttribute('aria-label',label);
   e.addEventListener('pointerdown',v=>{v.preventDefault();if(!paused&&!ended)fn(v)});
   e.addEventListener('keydown',v=>{if((v.key==='Enter'||v.key===' ')&&!paused&&!ended){v.preventDefault();v.stopPropagation();fn(v)}});return e},
  keys(m){keys=m},
  drag(on){const h=e=>{if(!paused&&!ended)on(e,e.type)};['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>svg.addEventListener(t,h));},
  pt(e){const r=svg.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H)||1;return{x:(e.clientX-r.left-(r.width-W*s)/2)/s,y:(e.clientY-r.top-(r.height-H*s)/2)/s}},
  // a row of answer buttons along the bottom
  choices(list,fn,y=370,h=58){const w=(328-(list.length-1)*12)/list.length;return list.map((o,i)=>{const x=16+i*(w+12),e=c.add(`<g class="btn"><rect x="${x}" y="${y+5}" width="${w}" height="${h}" rx="18" fill="${k.d}"/><g class="cap"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff"/>${o.svg?Art.at(x+w/2,y+h/2,o.svg):Art.T(x+w/2,y+h/2+7,o.t,o.t.length>8&&w<110?17:20,INK,600)}</g></g>`);c.tap(e,()=>fn(o.v??i),o.label||o.t);return e})},
  say(t){q('#say').textContent=t},
  good(x=180,y=200,f=1,step=true){c.right++;c.run++;c.best=Math.max(c.best,c.run);const p=Math.round(c.base*f*(1+.12*c.lv)*c.mult/5)*5;c.score+=p;c.mult=Math.min(5,1+Math.floor(c.run/4));if(step&&c.auto&&c.run%c.auto===0)c.lv=Math.min(12,c.lv+1);Snd.good(c.mult);pop(x,y,'+'+p,'ok');hud();return p},
  bad(x=180,y=200,t='Miss'){c.wrong++;c.run=0;c.mult=Math.max(1,c.mult-1);if(c.auto)c.lv=Math.max(0,c.lv-1);Snd.bad();if(t)pop(x,y,t,'no');svg.classList.remove('shake');void svg.getBoundingClientRect();svg.classList.add('shake');hud()},
  pop,hud:()=>hud(),
  // games played in rounds instead of against the clock
  rounds(n,fn){c.total=n;c.next=()=>{if(ended)return;if(round>=n)return finish();round++;hud();fn(round)};c.next()},
  finish:()=>finish()
 };
 function pop(x,y,t,cl){if(typeof t!=='string')return;const e=c.add(`<g transform="translate(${Math.max(46,Math.min(314,x))} ${Math.max(40,y)})"><g class="pop ${cl}"><rect x="${-14-t.length*5.6}" y="-17" width="${28+t.length*11.2}" height="32" rx="16"/><text y="6" text-anchor="middle" font-size="18" font-weight="700">${t}</text></g></g>`,fx);setTimeout(()=>e.remove(),750)}
 function hud(){q('#pts').textContent=c.score.toLocaleString('en');q('#mult').textContent='x'+c.mult;q('#mult').dataset.m=c.mult;
  if(c.total){q('#left').textContent=round+'/'+c.total;q('.meter i').style.transform=`scaleX(${(round-1)/c.total})`}}
 function hudTime(){if(!g.secs)return;const s=Math.max(0,Math.ceil(T/1000)),e=q('#left');if(e.textContent!==String(s)){e.textContent=s;host.firstChild.classList.toggle('low',s<=5);if(s<=5&&s>0)Snd.tick()}q('.meter i').style.transform=`scaleX(${Math.max(0,T/g.secs/1000)})`}
 function tick(dt){if(paused||ended)return;clock+=dt;
  for(;;){const d=timers.filter(t=>t.at<=clock).sort((a,z)=>a.at-z.at)[0];if(!d||ended)break;timers.splice(timers.indexOf(d),1);d.fn()}
  if(ended)return;for(const f of [...frames])f(dt);
  if(g.secs&&!ended){T-=dt;hudTime();if(T<=0)finish()}}
 function loop(t){raf=requestAnimationFrame(loop);const dt=last?Math.min(100,t-last):0;last=t;tick(dt)}
 function finish(){if(ended)return;ended=true;cancelAnimationFrame(raf);Snd.end();b.classList.add('done');const e=()=>{if(cur!==me)return;stop();done({score:c.score,right:c.right,wrong:c.wrong,best:c.best,extra:c.extra||0})};
  if(spark.n)askSpark(e);else setTimeout(e,650)}
 // side task: a spark flashes in the corner now and then, and the player keeps count
 const spark={n:0};
 function askSpark(e){const n=spark.n,lo=Math.max(1,n-1-R(3)),opts=[0,1,2,3].map(i=>lo+i);
  over.innerHTML=`<div class="box"><h2>How many sparks did you count?</h2><div class="nums">${opts.map(o=>`<button class="big" data-n="${o}">${o}</button>`).join('')}</div></div>`;over.hidden=false;
  over.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{const ok=+x.dataset.n===n;c.extra=ok?Math.round(c.score*.15/5)*5:0;c.score+=c.extra;c.sparkOk=ok;ok?Snd.good(5):Snd.bad();
   over.innerHTML=`<div class="box"><h2>${ok?'Right, '+n+'. Bonus +'+c.extra:'It was '+n+'. No bonus this time'}</h2></div>`;setTimeout(e,1100)})}
 function sparks(){const times=[];spark.n=3+R(4);for(let i=0;i<spark.n;i++)times.push(4000+(g.secs*1000-8000)*(i+.15+Math.random()*.6)/spark.n);
  const s=c.add(`<g transform="translate(334 24)"><g class="spark"><path d="M0 -17L4.500 -4.500L17 0L4.500 4.500L0 17L-4.500 4.500L-17 0L-4.500 -4.500Z" fill="#ffe27a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></g></g>`,fx).querySelector('.spark');
  times.forEach(t=>c.after(t,()=>{s.classList.add('lit');c.after(800,()=>s.classList.remove('lit'))}))}
 const useSpark=g.spark&&rank>0&&Math.random()<.4;
 let counting=false;
 function count(n){counting=true;over.hidden=false;over.innerHTML=`<div class="count">${n||'Go'}</div>`;n?Snd.tick():Snd.go();
  me.t=setTimeout(()=>{if(cur!==me)return;if(n)count(n-1);else{counting=false;over.hidden=true;over.innerHTML='';start()}},n?620:380)}
 function start(){paused=false;last=0;hud();hudTime();g.run(c);if(useSpark)sparks();raf=requestAnimationFrame(loop)}
 // leaving during the countdown pauses too, and carrying on counts in again
 function pause(){if(ended||paused&&!counting)return;const early=counting;counting=false;clearTimeout(me.t);paused=true;cancelAnimationFrame(raf);
  over.innerHTML=`<div class="box"><h2>Paused</h2><button class="cta" id="resume">Keep playing</button><button class="ghost" id="again">Start over</button><button class="ghost" id="quit">Leave the game</button></div>`;over.hidden=false;
  q('#resume').onclick=()=>{Snd.wake();if(early)return count(3);over.hidden=true;over.innerHTML='';paused=false;last=0;raf=requestAnimationFrame(loop)};q('#again').onclick=()=>play(g,rank,host,done);q('#quit').onclick=()=>{stop();done(null)};q('#resume').focus()}
 q('#pause').onclick=pause;
 const onKey=e=>{if(e.key==='Escape'){const r=q('#resume');r?r.click():pause();return}if(paused||ended||e.metaKey||e.ctrlKey||e.altKey)return;const f=keys[e.key]||keys[e.key.toLowerCase()]||(/^[a-z]$/i.test(e.key)&&keys.letter);if(f){e.preventDefault();f(e.key.toLowerCase())}};
 const onHide=()=>{if(document.hidden)pause()};
 document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onHide);
 const me=cur={c,tick,pause,finish,useSpark,kill(){ended=true;c.off?.();clearTimeout(me.t);cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onHide)}};
 if(useSpark){over.hidden=false;over.innerHTML=`<div class="box"><svg class="sp" viewBox="-20 -20 40 40"><path d="M0 -17L4.500 -4.500L17 0L4.500 4.500L0 17L-4.500 4.500L-17 0L-4.500 -4.500Z" fill="#ffe27a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></svg><h2>Bonus card</h2><p>A spark will flash in the top corner while you play. Count the flashes for 15% extra points.</p><button class="cta" id="okb">Got it</button></div>`;q('#okb').onclick=()=>{Snd.wake();count(3)}}
 else count(3);
}
function stop(){cur?.kill();cur=null}
window.Engine={G,W,H,R,pick,shuffle,play,stop,Snd,get cur(){return cur}};
}
