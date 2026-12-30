// The game engine: one clock, scoring, sound and the frame every game plays in.
// A game draws on an SVG board 360 wide and 440 tall and talks to the context object `c`.
{
const {SK,INK}=Art,W=360,H=440;
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const G=[];                       // every game, in the order the list shows them

// sound: made on the fly, no files. Every note is a soft pluck with a quieter octave above it, sent through a short
// echo so it does not stop dead. Right answers climb a five-note scale as a run grows, so a good run plays a tune
const SCALE=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98,1760];
const Snd={on:true,ac:null,out:null,
 wake(){if(!this.on)return;try{if(!this.ac){const a=this.ac=new (window.AudioContext||window.webkitAudioContext)(),m=this.out=a.createGain(),f=a.createBiquadFilter(),d=a.createDelay(.5),w=a.createGain(),b=a.createGain(),z=a.createDynamicsCompressor();
   f.type='lowpass';f.frequency.value=5200;d.delayTime.value=.11;w.gain.value=.16;b.gain.value=.28;m.connect(f);f.connect(z);f.connect(d);d.connect(w);w.connect(z);d.connect(b);b.connect(d);z.connect(a.destination)}if(this.ac.state!=='running')this.ac.resume().catch(()=>{})}catch{}},
 tone(f,t=.12,type='sine',v=.13,d=0,to=0){const a=this.ac;if(!this.on||!a||a.state!=='running')return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+d;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+t);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(g).connect(this.out);o.start(s);o.stop(s+t+.02)},
 pluck(f,v=.15,d=0,t=.3){this.tone(f,t,'triangle',v,d);this.tone(f*2,t*.5,'sine',v*.35,d);this.tone(f*3.01,.05,'sine',v*.14,d)},
 good(run=1){const n=Math.min(SCALE.length-1,Math.max(0,run-1));this.pluck(SCALE[n],.15);if(run>1&&run%4===0)this.pluck(SCALE[Math.max(0,n-2)],.1,.06)},
 bad(){this.tone(196,.2,'sine',.2,0,92);this.tone(98,.16,'triangle',.12,0,60)},tick(){this.tone(1240,.035,'sine',.06)},
 go(){this.pluck(1046.5,.15,0,.35);this.pluck(783.99,.09)},end(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>this.pluck(f,.13,i*.085,.45))},
 rankUp(){[523.25,659.25,783.99,1046.5,1318.51].forEach((f,i)=>this.pluck(f,.13,i*.1,.55));[523.25,783.99,1318.51].forEach(f=>this.pluck(f,.08,.62,.9))}};
// a touch you can feel: 'tap' for a right answer, 'miss', and 'win'. The Android app does it without needing a permission
const Buzz={on:true,go(k){if(!this.on)return;const a=window.SixfoldApp;if(a?.buzz)a.buzz(k);else try{navigator.vibrate?.({tap:10,miss:[25,45,25],win:[12,60,12,60,30]}[k])}catch{}}};

// games whose scenery runs off the top and bottom of the board. The others leave room above it on a tall phone
const WIDE=new Set('balance basket boat burrow clouds firefly kites liftoff meteor river holding sub tower pulse tunnel gate three'.split(' '));
// one right answer is a whole puzzle in these, so it is enough practice. Elsewhere it takes three
const ONCE=new Set('line picture gatehouse blocks slide streets bridge search'.split(' '));
const MISS=600;                   // how long a wrong answer holds up the next question, so guessing at speed never pays
let cur=null;                     // the running game, if any
// o.practice: no clock and no score, with a hint if the player is stuck. o.secs: a shorter clock, for the relay
function play(g,rank,host,done,o={}){
 const prac=!!o.practice,SECS=prac?0:o.secs||g.secs,want=ONCE.has(g.id)?1:3,L=window.Lang.t;if(prac)rank=0;
 stop();
 const k=SK[g.skill];
 host.innerHTML=`<section class="play${WIDE.has(g.id)?'':' roomy'}${prac?' prac':''}" data-g="${g.id}" style="--k:${k.k};--d:${k.d};--l:${k.l};--on:${k.on}">
  <div class="hud"><button class="rnd" id="pause" aria-label="${L('Pause')}"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
   ${prac?`<span class="plabel">${L('Practice')}</span><span class="pdots" id="pdots">${'<i></i>'.repeat(want)}</span><button class="skip" id="skip">${L('Skip')}</button>`:`<div class="meter" aria-hidden="true"><i></i></div><span class="left" id="left"></span><span class="mult" id="mult">x1</span><b class="pts" id="pts" aria-label="${L('Score')}">0</b>`}</div>
  <div class="stage"><div class="combo" id="combo" aria-hidden="true">${prac?`<p>${L('No clock and no score. Take your time.')}</p>`:`<svg viewBox="-60 -60 120 120">${[0,1,2,3,4,5].map(i=>`<path d="M0 -12C-22 -22 -20 -46 0 -56C20 -46 22 -22 0 -12Z" transform="rotate(${i*60})"/>`).join('')}<circle r="10"/></svg><div><b id="cpts">0</b><span id="crun"></span></div>`}</div><svg id="board" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="${g.name}"><g id="b"></g><g id="fx"></g></svg></div>
  <p class="sr" id="say" aria-live="polite"></p><div class="over" id="over" hidden></div></section>`;
 const q=s=>host.querySelector(s),svg=q('#board'),b=q('#b'),fx=q('#fx'),over=q('#over');
 let clock=0,timers=[],frames=[],last=0,raf=0,paused=true,ended=false,keys={},T=SECS*1000,round=0,cleanup=[],again=false;
 const c={g,el:b,svg,W,H,INK,k,score:0,right:0,wrong:0,run:0,best:0,mult:1,lv:prac?0:Math.min(6,Math.floor(rank*.9)),rank,base:50,auto:4,ans:{},
  now:()=>clock,
  // the next question: at once after a right answer, a moment later after a wrong one
  deal(ok,fn,ms=120){return c.after(ok?ms:MISS,fn)},
  after(ms,fn){const t={at:clock+ms,fn};timers.push(t);return t},cancel(t){timers=timers.filter(x=>x!==t)},
  frame(fn){frames.push(fn);return()=>{frames=frames.filter(f=>f!==fn)}},
  // replace the board, or add to it, and get the new element back
  draw(html){b.innerHTML=html;return b},
  add(html,to=b){const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=html;to.appendChild(e);return e},
  tap(e,fn,label){e.classList.add('tap');e.setAttribute('role','button');e.setAttribute('tabindex','0');if(label)e.setAttribute('aria-label',label);
   e.addEventListener('pointerdown',v=>{v.preventDefault();if(!paused&&!ended&&!(v.button>0))fn(v)});
   e.addEventListener('keydown',v=>{if((v.key==='Enter'||v.key===' ')&&!paused&&!ended){v.preventDefault();v.stopPropagation();if(!v.repeat)fn(v)}});return e},
  // a key held down answers once. Games you walk in can ask for repeats
  keys(m,rep=false){keys=m;again=rep},
  // listen to the whole page until the game ends
  listen(types,fn,on=document){for(const t of types)on.addEventListener(t,fn);cleanup.push(()=>{for(const t of types)on.removeEventListener(t,fn)})},
  // keys that act for as long as they are held: {arrowleft:'l'} gives an object with l true or false
  hold(map,more={}){const k={};c.listen(['keydown','keyup'],e=>{const q=map[String(e.key).toLowerCase()];if(q)k[q]=e.type==='keydown'});c.listen(['blur'],()=>{for(const q in k)k[q]=false},window);
   c.keys({...Object.fromEntries(Object.keys(map).map(a=>[a,()=>{}])),...more});return k},
  // One finger at a time: a second touch, such as a thumb on a button, neither moves the drag nor ends it. With `newest` it takes over.
  // A game returns false from a pointerdown it has no use for, which leaves the next finger free to drag
  drag(on,newest=false){let id=null;const n=e=>e.pointerId??1;
   svg.addEventListener('pointerdown',e=>{if(paused||ended||e.button>0||id!==null&&!newest)return;if(on(e,e.type)!==false)id=n(e)});
   c.listen(['pointermove','pointerup','pointercancel'],e=>{if(id===null||n(e)!==id)return;if(e.type!=='pointermove')id=null;else if(paused)return;if(!ended)on(e,paused?'pointercancel':e.type)})},
  pt(e){const r=svg.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H)||1;return{x:(e.clientX-r.left-(r.width-W*s)/2)/s,y:(e.clientY-r.top-(r.height-H*s)/2)/s}},
  // a row of answer buttons along the bottom
  choices(list,fn,y=370,h=58){const w=(328-(list.length-1)*12)/list.length;return list.map((o,i)=>{const tx=o.t&&L(o.t),x=16+i*(w+12),e=c.add(`<g class="btn"><rect x="${x}" y="${y+5}" width="${w}" height="${h}" rx="18" fill="${k.d}"/><g class="cap"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff"/>${o.svg?Art.at(x+w/2,y+h/2,o.svg):Art.T(x+w/2,y+h/2+7,tx,tx.length>8&&w<110?17:20,INK,600)}</g></g>`);c.tap(e,()=>fn(o.v??i),L(o.label||o.t));return e})},
  say(t){q('#say').textContent=L(t)},
  good(x=180,y=200,f=1,step=true){c.right++;c.run++;c.best=Math.max(c.best,c.run);const p=Math.round(c.base*f*(1+.12*c.lv)*c.mult/5)*5;c.score+=p;c.mult=Math.min(5,1+Math.floor(c.run/4));if(step&&c.auto&&c.run%c.auto===0)c.lv=Math.min(12,c.lv+1);Snd.good(c.run);Buzz.go('tap');stuck=0;unhint();pop(x,y,prac?L('Right'):'+'+p,'ok');hud();if(prac&&c.right>=want&&!passed){passed=true;setTimeout(()=>cur===me&&finish(),900)}return p},
  bad(x=180,y=200,t='Miss'){c.wrong++;c.run=0;c.mult=Math.max(1,c.mult-1);if(c.auto)c.lv=Math.max(0,c.lv-1);Snd.bad();Buzz.go('miss');if(prac)stuck=2600;if(t)pop(x,y,t,'no');svg.classList.remove('shake');void svg.getBoundingClientRect();svg.classList.add('shake');hud()},
  pop,hud:()=>hud(),
  // games played in rounds instead of against the clock
  rounds(n,fn){c.total=n;c.next=()=>{if(ended)return;if(round>=n)return finish();round++;hud();fn(round)};c.next()},
  finish:()=>finish()
 };
 function pop(x,y,t,cl){if(typeof t!=='string')return;t=L(t);const m=Math.min(180,18+t.length*5.6),e=c.add(`<g transform="translate(${Math.max(m,Math.min(W-m,x))} ${Math.max(40,y)})"><g class="pop ${cl}"><rect x="${-14-t.length*5.6}" y="-17" width="${28+t.length*11.2}" height="32" rx="16"/><text y="6" text-anchor="middle" font-size="18" font-weight="700">${t}</text></g></g>`,fx);setTimeout(()=>e.remove(),750)}
 // practice: after a miss or a long think, ring the right answer if the game can point at one
 let stuck=0,ring=null,passed=false;const unhint=()=>{ring?.classList.remove('hint');ring=null};
 const hint=()=>{try{const e=c.ans.ok?.();if(e?.classList&&e!==ring){unhint();ring=e;e.classList.add('hint')}else if(!e)unhint()}catch{}};
 function hud(){if(prac){[...q('#pdots').children].forEach((e,i)=>e.classList.toggle('on',i<c.right));return}
  q('#cpts').textContent=c.score.toLocaleString('en');q('#crun').textContent=c.run>1?L(`${c.run} in a row`):'';const lit=c.run>=20?6:c.mult>1||c.run?c.mult:0;q('#combo').classList.toggle('full',lit===6);q('#combo').querySelectorAll('path').forEach((e,i)=>e.classList.toggle('on',i<lit));
  q('#pts').textContent=c.score.toLocaleString('en');q('#mult').textContent='x'+c.mult;q('#mult').dataset.m=c.mult;
  if(c.total){q('#left').textContent=round+'/'+c.total;q('.meter i').style.transform=`scaleX(${(round-1)/c.total})`}}
 function hudTime(){if(!SECS)return;const s=Math.max(0,Math.ceil(T/1000)),e=q('#left');if(e.textContent!==String(s)){e.textContent=s;host.firstChild.classList.toggle('low',s<=5);if(s<=5&&s>0)Snd.tick()}q('.meter i').style.transform=`scaleX(${Math.max(0,T/SECS/1000)})`}
 function tick(dt){if(paused||ended)return;clock+=dt;
  for(;;){const d=timers.filter(t=>t.at<=clock).sort((a,z)=>a.at-z.at)[0];if(!d||ended)break;timers.splice(timers.indexOf(d),1);d.fn()}
  if(ended)return;for(const f of [...frames])f(dt);
  if(prac&&!ended&&(stuck+=dt)>4200)hint();
  if(SECS&&!ended){T-=dt;hudTime();if(T<=0)finish()}}
 function loop(t){raf=requestAnimationFrame(loop);const dt=last?Math.min(100,t-last):0;last=t;tick(dt)}
 function finish(){if(ended)return;ended=true;cancelAnimationFrame(raf);Snd.end();Buzz.go('win');b.classList.add('done');const e=()=>{if(cur!==me)return;stop();done({score:c.score,right:c.right,wrong:c.wrong,best:c.best,extra:c.extra||0,practice:prac})};
  if(spark.n)askSpark(e);else setTimeout(e,650)}
 // side task: a spark flashes in the corner now and then, and the player keeps count
 const spark={n:0};
 function askSpark(e){const n=spark.n,lo=Math.max(1,n-1-R(3)),opts=[0,1,2,3].map(i=>lo+i);
  over.innerHTML=`<div class="box"><h2>${L('How many sparks did you count?')}</h2><div class="nums">${opts.map(o=>`<button class="big" data-n="${o}">${o}</button>`).join('')}</div></div>`;over.hidden=false;
  over.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{const ok=+x.dataset.n===n;c.extra=ok?Math.round(c.score*.15/5)*5:0;c.score+=c.extra;c.sparkOk=ok;ok?Snd.good(5):Snd.bad();
   over.innerHTML=`<div class="box"><h2>${L(ok?`Right, ${n}. Bonus +${c.extra}`:`It was ${n}. No bonus this time`)}</h2></div>`;setTimeout(e,1100)})}
 function sparks(){const times=[];spark.n=3+R(4);for(let i=0;i<spark.n;i++)times.push(4000+(g.secs*1000-8000)*(i+.15+Math.random()*.6)/spark.n);
  const s=c.add(`<g transform="translate(340 5) scale(.82)"><g class="spark"><path d="M0 -17L4.500 -4.500L17 0L4.500 4.500L0 17L-4.500 4.500L-17 0L-4.500 -4.500Z" fill="#ffe27a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></g></g>`,fx).querySelector('.spark');
  times.forEach(t=>c.after(t,()=>{s.classList.add('lit');c.after(800,()=>s.classList.remove('lit'))}))}
 const useSpark=g.spark&&rank>0&&!prac&&!o.secs&&Math.random()<.4;
 let counting=false;
 function count(n){counting=true;over.hidden=false;over.innerHTML=`<div class="count">${o.title?`<small>${o.title}</small>`:''}${n||L('Go')}</div>`;n?Snd.tick():Snd.go();
  me.t=setTimeout(()=>{if(cur!==me)return;if(n)count(n-1);else{counting=false;over.hidden=true;over.innerHTML='';start()}},n?620:380)}
 function start(){paused=false;last=0;hud();hudTime();g.run(c);if(useSpark)sparks();raf=requestAnimationFrame(loop)}
 // leaving during the countdown pauses too, and carrying on counts in again
 function pause(){if(ended||paused&&!counting)return;const early=counting;counting=false;clearTimeout(me.t);paused=true;cancelAnimationFrame(raf);
  over.innerHTML=`<div class="box"><h2>${L('Paused')}</h2><button class="cta" id="resume">${L('Keep playing')}</button>${o.secs?'':`<button class="ghost" id="again">${L('Start over')}</button>`}<button class="ghost" id="quit">${L('Leave the game')}</button></div>`;over.hidden=false;
  q('#resume').onclick=()=>{Snd.wake();if(early)return count(3);over.hidden=true;over.innerHTML='';paused=false;last=0;raf=requestAnimationFrame(loop)};if(q('#again'))q('#again').onclick=()=>play(g,rank,host,done,o);q('#quit').onclick=()=>{stop();done(null)};q('#resume').focus()}
 q('#pause').onclick=pause;if(prac)q('#skip').onclick=()=>{stop();done({practice:true,skipped:true})};
 const onKey=e=>{if(e.key==='Escape'){const r=q('#resume');r?r.click():pause();return}if(paused||ended||e.metaKey||e.ctrlKey||e.altKey)return;const f=keys[e.key]||keys[e.key.toLowerCase()]||(/^[a-z]$/i.test(e.key)&&keys.letter);if(f){e.preventDefault();if(!e.repeat||again||e.key==='Backspace')f(e.key.toLowerCase())}};
 const onHide=()=>{if(document.hidden)pause()};
 document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onHide);
 const me=cur={c,practice:prac,tick,pause,finish,useSpark,kill(){ended=true;for(const f of cleanup)f();clearTimeout(me.t);cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onHide)}};
 if(useSpark){over.hidden=false;over.innerHTML=`<div class="box"><svg class="sp" viewBox="-20 -20 40 40"><path d="M0 -17L4.500 -4.500L17 0L4.500 4.500L0 17L-4.500 4.500L-17 0L-4.500 -4.500Z" fill="#ffe27a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></svg><h2>${L('Bonus card')}</h2><p>${L('A spark will flash in the top corner while you play. Count the flashes for 15% extra points.')}</p><button class="cta" id="okb">${L('Got it')}</button></div>`;q('#okb').onclick=()=>{Snd.wake();count(3)}}
 else count(3);
}
function stop(){cur?.kill();cur=null}
window.Engine={G,W,H,R,pick,shuffle,play,stop,Snd,Buzz,get cur(){return cur}};
}
