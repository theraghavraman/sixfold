// the app around the games: first visit, workout, swap, ranks, saving to a mock database, two devices, reset
const {boot,sleep}=require('./h'),assert=require('assert');
const mkdb=()=>{const m=new Map();const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v,metadata:{fromCache:false}});
 return{m,collection:c=>({doc:i=>({get:async()=>snap(i,m.get(c+'/'+i)),set:async v=>{await sleep(2);m.set(c+'/'+i,JSON.parse(JSON.stringify(v)))}}),
  get:async()=>{const d=[...m].filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>snap(k.split('/').pop(),v));return{docs:d,empty:!d.length,metadata:{fromCache:false}}}})}};
async function main(){
 const db=mkdb(),user={id:async()=>'u_1'};const {w,errs}=boot({db,user});const $=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)];
 assert.equal(w.App.view,'welcome');$('[data-goal=memory]').click();$('[data-goal=language]').click();assert.equal($$('[aria-pressed=true]').length,2);$('#begin').click();assert.equal(w.App.view,'today');
 assert.equal($$('.rows .row').length,6);const l=[...w.Store.today()];assert.equal(new Set(l).size,6);assert(l.filter(i=>['memory','language'].includes(w.Store.by(i).skill)).length>=3);
 $('[data-go=games]').click();assert.equal($$('[data-game]').length,w.Engine.G.length);$('[data-go=today]').click();assert.deepEqual([...w.Store.today()],l);
 $('[data-swap="2"]').click();const l2=[...w.Store.today()];assert.notEqual(l2[2],l[2]);assert.equal(w.Store.by(l2[2]).skill,w.Store.by(l[2]).skill);
 // play the whole workout, ending each game early with a set score
 for(let i=0;i<6;i++){
  if(i===0)$('.hero .cta').click();
  assert.equal(w.App.view,'pre');$('#playb').click();
  for(let k=0;k<200&&(!w.Engine.cur||!$('#over').hidden);k++){$('#okb')?.click();await sleep(5)}
  const c=w.Engine.cur.c;
  if(i===1){w.Engine.cur.pause();assert(!$('#over').hidden);const s0=c.now();w.Engine.cur.tick(500);assert.equal(c.now(),s0,'clock stops while paused');$('#resume').click()}
  c.score=c.g.target;c.right=9;c.finish();await sleep(60);$('[data-n]')?.click();
  for(let k=0;k<100&&w.App.view!=='result';k++)await sleep(5);
  assert.equal(w.App.view,'result');$('#nextb').click()}
 assert.equal(w.App.view,'done');$('[data-go=today]').click();assert.match($('h1').textContent,/six are done/);assert.equal(w.Store.streak(),1);await sleep(100);
 assert.equal(w.Store.sync,'synced');const doc=[...db.m].find(([k])=>k.includes('plays-'));assert.equal(doc[1].plays.length,6);
 // another device with nothing saved locally sees everything
 const b=boot({db,user});await sleep(120);assert.equal(b.w.App.view,'today');assert.equal(b.w.Store.plays.length,6);
 // it adds a game while the first one adds another: both survive
 b.w.Store.add('glow',{score:1500,right:4,wrong:1,best:4});w.Store.add('ice',{score:900,right:4,wrong:1,best:4});await sleep(150);
 const c=boot({db,user});await sleep(120);assert.equal(c.w.Store.plays.length,8,'both devices kept');
 // ranks: twice in a row to go up, never down
 const e=boot(),T=e.w.Store.by('glow').target;assert.equal(e.w.Store.sync,'local');
 const steps=[[T*0.6,0],[T*0.6,1],[T*0.6,1],[0,1],[T*0.6,1],[T*0.6,2],[0,2]];
 for(const [s,r] of steps){e.w.Store.add('glow',{score:Math.round(s),right:1,wrong:0,best:1});assert.equal(e.w.Store.rank('glow').r,r,'rank after '+s);await sleep(3)}
 assert(e.w.Store.total()>0&&e.w.Store.total()<1000);for(const v of['progress','you','games','today'])e.w.App.show(v);
 // each extra workout holds as many games as its label says, whichever skill is lowest
 for(const low of Object.keys(e.w.Art.SK)){const g=boot();g.w.Engine.G.forEach(x=>g.w.Store.add(x.id,{score:x.skill===low?50:x.target,right:9,wrong:0,best:9}));const X=g.w.Store.extra,sk=l=>l.map(x=>x.skill);
  assert.equal(g.w.Store.lowest(),low);assert.deepEqual(sk(X.grow(low)),Array(4).fill(low),'a petal is four games of '+low);assert.equal(X.fresh().length,3);assert.equal(X.rematch().length,3);assert.equal(new Set(X.relay().map(x=>x.id)).size,5);errs.push(...g.errs)}
 // reset clears this device and the others
 // the Android Back button: pause, leave, and step back through the screens
 {const A=c.w.App,d=c.w.document,o=s=>d.querySelector('#over '+s);A.show('today');assert.equal(A.back(),false);A.show('games');assert.equal(A.back(),true);assert.equal(A.view,'today');
  const play=()=>{A.show('games');d.querySelector('[data-game=ink]').click();assert.equal(A.view,'pre');d.querySelector('#playb').click();assert.equal(A.view,'play')};
  play();assert(o('.count'));A.back();assert.equal(A.view,'games');assert.equal(c.w.Engine.cur,null);
  play();for(let k=0;k<800&&!d.querySelector('#over').hidden;k++)await sleep(5);A.back();assert(o('#quit'),'Back pauses the game');assert.equal(A.view,'play');A.back();assert.equal(A.view,'games');
  A.show('pre','ink');A.back();assert.equal(A.view,'games')}
 const S=c.w.Store;c.w.App.show('you');c.w.document.querySelector('[data-act=ask]').click();c.w.document.querySelector('[data-act=reset]').click();assert.equal(S.plays.length,0);await sleep(100);
 const d=boot({db,user});await sleep(120);assert.equal(d.w.Store.plays.length,0,'reset holds on other devices');assert.equal(d.w.Store.me.goals.length,2);
 // damaged local data
 const f=boot({store:{me:{setup:true,goals:['memory']},plays:[[1,'nope',3],['x'],null,[Date.now(),'glow',500,3,1,3]]}});assert.equal(f.w.Store.plays.length,1);
 for(const p of Object.keys(f.w.Store.extra)){const x=f.w.Store.extra[p]('memory');assert(x.length>=3&&x.every(Boolean),p)}
 for(const x of [b,c,d,e,f])errs.push(...x.errs);
 console.log('flow ok, script errors:',errs.length,errs.slice(0,3).join('\n'));process.exit()}
main().catch(e=>{console.error(e);process.exit(1)});
