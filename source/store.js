// What the app remembers. Every number on screen is worked out from the list of finished games, so nothing can drift.
// It is kept on this device at once, and in the page's private database for the signed-in player when there is one.
{
const KEY='sixfold-v1',{G}=Engine,{SIX}=Art,by=id=>G.find(g=>g.id===id);
const RELAY='~relay';   // the relay is saved among the games, so it keeps a streak going, but it never counts towards a skill
// What the targets were up to version 1.1.1. Scores from before the change are still read against these, so nobody loses a rank
const WAS={ice:4300,glow:3000,ricochet:2400,putback:4800,half:5600,again:10500,ticker:7500,odd:7000,sort:12000,rising:12000,picture:1600,sums:4500,shoal:8500,ink:8500,swap:8500,crate:3500,seven:4500,twins:6000,river:8000,smile:9500,firefly:12000,spin:3200,depart:4200,streets:4000,twoback:8000,tunnel:12000,exact:5200,tracker:5500,gate:13000,junk:14000,hats:9000,holding:7000,sub:8000,burrow:19000,pulse:15000,blocks:3200,bigger:7500,slide:2200,gatehouse:4000,meteor:22000,stream:6500,line:2800,swipe:2400,alike:4500,clouds:8000,bridge:2200,sprout:3600,search:9000,bright:9500,three:10500,mood:7500,lining:8000,cheerup:8500,felt:5500,liftoff:10500,boat:7000,basket:5000,balance:5500,tower:18000,kites:12000,trace:14000};
for(const g of G){g.target=window.TARGETS[g.id];window.Lang.learn(g)}
const RANKS=['Starter','Learner','Steady','Skilled','Expert','Master','Champion'],STEP=[.35,.5,.65,.8,1,1.2];
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=(k,n)=>{const[y,m,d]=k.split('-').map(Number);return day(new Date(y,m-1,d+n,12).getTime())};
// marks: when this player moved to the new targets. 1 means they never played with the old ones
let me={goals:[],setup:false,sound:true,buzz:true,look:'auto',remind:null,duel:null,marks:0,resetAt:0,today:null,at:0},plays=[],saved=true;const subs=[];
// a damaged save should cost as little as possible, so anything unreadable goes back to its default
const tidy=m=>({...m,goals:(Array.isArray(m.goals)?m.goals:[]).filter(s=>SIX.includes(s)||s==='coordination').slice(0,3),setup:!!m.setup,sound:m.sound!==false,buzz:m.buzz!==false,look:['light','dark'].includes(m.look)?m.look:'auto',remind:/^([01]\d|2[0-3]):[0-5]\d$/.test(m.remind)?m.remind:null,duel:by(m.duel?.id)&&m.duel.score>0?{id:m.duel.id,score:+m.duel.score}:null,marks:+m.marks>0?+m.marks:0,at:+m.at||0,resetAt:m.resetAt<=Date.now()?m.resetAt:0,today:Array.isArray(m.today?.list)?m.today:null});
const clean=a=>(Array.isArray(a)?a:[]).filter(p=>Array.isArray(p)&&typeof p[0]==='number'&&(by(p[1])||p[1]===RELAY)&&Number.isFinite(p[2]));
const merge=(a,b)=>{const m=new Map();for(const p of[...a,...b])m.set(p[0]+p[1],p);return[...m.values()].filter(p=>p[0]>me.resetAt).sort((x,y)=>x[0]-y[0])};
// ---- saving. In the Android app the main copy is a file in the app's private folder, which a crash cannot leave half written (Saves.java),
// and the page's own storage has a second one. In a browser the page's storage is the main copy. The copy from the last start is kept as well.
const disk=window.SixfoldApp?.saveText?window.SixfoldApp:null,FILE={'':'scores','-last':'scores-last','-damaged':'scores-damaged'};
const page={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,t)=>{try{t==null?localStorage.removeItem(k):localStorage.setItem(k,t);return true}catch{return false}}};
const copies=n=>[disk&&disk.loadText(FILE[n]),page.get(KEY+n)].filter(Boolean);
const put=(n,t)=>{let ok=disk&&n&&t!=null||page.set(KEY+n,t);if(!ok&&!n&&!disk){page.set(KEY+'-last',null);ok=page.set(KEY,t)}return disk?(t==null?disk.removeText(FILE[n]):disk.saveText(FILE[n],t)):ok};
const readable=t=>{try{const j=JSON.parse(t);return j&&typeof j==='object'&&!Array.isArray(j)?j:null}catch{return null}};
const saveLocal=()=>{saved=put('',JSON.stringify({me,plays}))};
let trouble=null;   // 'recovered': an earlier copy was used, 'lost': nothing could be read
// finished games are only ever added, so the scores in every readable copy are put together and the newest settings win
{const main=copies(''),all=[...main,...copies('-last')].map(readable).filter(Boolean);
 if(all.length){const m=all.map(j=>tidy({...me,...j.me})).sort((a,b)=>b.at-a.at);me={...m[0],resetAt:Math.max(...m.map(x=>x.resetAt))};plays=merge(all.flatMap(j=>clean(j.plays)),[])}
 if(!me.marks)me.marks=plays.length?Date.now():1;
 if(main.length&&!main.some(readable)){trouble=all.length?'recovered':'lost';if(!all.length)put('-damaged',main[0])}
 if(me.setup||plays.length)put('-last',JSON.stringify({me,plays}));
 if(trouble==='recovered')saveLocal()}   // the damaged copy is replaced at once
document.addEventListener('visibilitychange',()=>{if(!saved)saveLocal()});   // there may be space again
// each device writes its own list, so two devices never overwrite each other
let dev;try{dev=localStorage.getItem(KEY+'-device')}catch{}
if(!/^[a-z0-9]{6,}$/.test(dev||'')){dev=Math.random().toString(36).slice(2,10).padEnd(8,'0');try{localStorage.setItem(KEY+'-device',dev)}catch{}}
let sync='local',db=null,uid=null,q=Promise.resolve();
const tell=()=>subs.forEach(f=>f());
const mk=t=>'plays-'+day(t).slice(0,7),ref=n=>db.collection('data/users/'+uid).doc(n);
// an account last used with the old version brings scores made against the old targets
const takeMe=d=>{if(d&&!d.marks&&!plays.length)me.marks=Date.now();if(d&&(d.at>me.at||(d.setup&&!me.setup)))me=tidy({...me,...d});else if(d&&d.resetAt>me.resetAt)me.resetAt=d.resetAt};
const once=async f=>{try{return await f()}catch(e){if(e?.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,400+Math.random()*600));return f()}};
// one write at a time, and always onto a fresh copy of what is stored
const pushPlays=months=>{if(!db)return;q=q.then(async()=>{for(const m of months){const r=ref(m+'-'+dev),s=await once(()=>r.get());if(s.metadata?.fromCache)throw{code:'unavailable'};const had=s.exists?clean(s.data().plays?.map(x=>JSON.parse(x))||[]):[],all=merge(had,plays.filter(p=>mk(p[0])===m&&p[6]===dev));if(all.length!==had.length||all.some((p,i)=>p[0]!==had[i][0]))await once(()=>r.set({plays:all.map(p=>JSON.stringify(p))}))}sync='synced';tell()}).catch(()=>{sync='failed';tell()})};
const pushMe=()=>{if(!db)return;const c=JSON.parse(JSON.stringify(me));q=q.then(()=>once(()=>ref('me').set(c))).then(()=>{sync='synced';tell()}).catch(()=>{sync='failed';tell()})};
const setMe=o=>{me={...me,...o,at:Date.now()};saveLocal();pushMe()};
async function connect(){try{const[d,u]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);const id=await u?.id();if(!d||!id)return;db=d;uid=id;sync='loading';
  const s=await once(()=>db.collection('data/users/'+uid).get());if(s.metadata?.fromCache&&s.empty)throw 0;
  const months=[];let mine=false;for(const x of s.docs){if(x.id==='me'){mine=true;takeMe(x.data())}}for(const x of s.docs)if(x.id.startsWith('plays-'))months.push(...clean((x.data().plays||[]).map(y=>JSON.parse(y))));
  const n=plays.length;plays=merge(plays,months);saveLocal();sync='synced';tell();
  if(n)pushPlays([...new Set(plays.filter(p=>p[6]===dev).map(p=>mk(p[0])))]);if(!mine&&me.setup)pushMe()}catch{sync=db?'failed':'local';tell()}}

// ---- numbers. A play is [time, game, score, right, wrong, best run, device]
// plays sorted by game once, so a long history stays quick
let index=null,from=null,size=0;const byGame=()=>{if(from!==plays||size!==plays.length){index=new Map();for(const p of plays){const a=index.get(p[1]);a?a.push(p):index.set(p[1],[p])}from=plays;size=plays.length}return index};
const of=(id,till=Infinity)=>(byGame().get(id)||[]).filter(p=>p[0]<till);
// what a score is worth: 1 is the target, whichever version it was played in
const worth=p=>p[2]/(p[0]<me.marks&&WAS[p[1]]||by(p[1]).target);
// the score that takes you from rank r to the next, as shown on screen
const mark=(id,r)=>Math.max(50,Math.round(by(id).target*STEP[r]/50)*50);
const beats=(p,r)=>p[0]<me.marks?worth(p)>=STEP[r]:p[2]>=mark(p[1],r);
// ranks only go up: beat the next mark twice in a row
const rank=(id,till)=>{let r=0,once=false;for(const p of of(id,till)){if(r>=6)break;if(beats(p,r)){if(once){r++;once=false}else once=true}else once=false}return{r,once,next:r<6?mark(id,r):null}};
// a game's score out of 1,000 leans on the last five plays, newest most
const gs=(id,till)=>{const a=of(id,till).slice(-5);if(!a.length)return null;let s=0,w=0;a.forEach((p,i)=>{s+=worth(p)*(i+1);w+=i+1});return Math.round(1000*(1-Math.exp(-1.1*s/w)))};
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
const inSkill=(s,till)=>G.filter(g=>g.skill===s).map(g=>gs(g.id,till)).filter(v=>v!=null);
// A skill is its three best games, and a place not filled yet counts as nothing. So trying a new game can add to the
// score but can never take from it, and the Sixfold score is the average of all seven skills
const BEST=3,skill=(s,till)=>{const v=inSkill(s,till).sort((a,b)=>b-a).slice(0,BEST);return v.length?Math.round(v.reduce((x,y)=>x+y,0)/BEST):null};
const ALL=[...SIX,'coordination'];
const skills=till=>Object.fromEntries(ALL.map(s=>[s,skill(s,till)]));
const total=till=>{const v=ALL.map(s=>skill(s,till));return v.some(x=>x!=null)?Math.round(v.reduce((x,y)=>x+(y||0),0)/ALL.length):null};
// how well someone does in a skill, however few of its games they have tried. This is what the workout goes by
const level=(s,till)=>avg(inSkill(s,till));
const days=()=>{const m={};for(const p of plays){const k=day(p[0]);m[k]=(m[k]||0)+1}return m};
// Seven days of training earn a shield, two at most. A missed day uses one up instead of ending the streak
let kept=null;const run=()=>{const now=day();if(kept&&kept.k===now&&kept.p===plays&&kept.l===plays.length)return kept;
 const d=days(),first=Object.keys(d).sort()[0];let n=0,shields=0,best=0,saved=[];
 if(first)for(let k=first;k<=now;k=addDays(k,1)){if(d[k]){n++;if(n%7===0)shields=Math.min(2,shields+1)}else if(k!==now){if(n&&shields){shields--;saved.push(k)}else n=shields=0}best=Math.max(best,n)}
 return kept={k:now,p:plays,l:plays.length,n,shields,best,saved:new Set(saved)}};
const streak=()=>run().n;
// three things to aim for in each game
const awards=id=>{const a=of(id);return[{t:'10 right in a row',ok:a.some(p=>p[5]>=(by(id).rounds?6:10))},{t:'A game with no mistakes',ok:a.some(p=>p[4]===0&&p[3]>=4)},{t:'Reach '+by(id).target.toLocaleString('en'),ok:a.some(p=>worth(p)>=1)}].map((x,i)=>i===0&&by(id).rounds?{...x,t:'6 right in a row'}:x)};

// ---- the daily workout: six games. The skills the player chose, more of whatever their scores say is weakest, and the
// skills they have not trained for longest. It only looks at the days before, so it stays put while they play
const seeded=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
const build=k=>{const r=seeded(k+'six'),mix=a=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]),goals=me.goals,[y0,m0,d0]=k.split('-').map(Number),dawn=new Date(y0,m0-1,d0).getTime();
 const lv=ALL.map(s=>[s,level(s,dawn)]).filter(v=>v[1]!=null).sort((a,b)=>a[1]-b[1]),mean=avg(lv.map(v=>v[1])),slots=goals.map(s=>[s,'goal']);
 if(goals.length&&(goals.length<3||lv.length<3))slots.push([mix(goals)[0],'goal']);
 if(lv.length>2){slots.push([lv[0][0],'weak']);if(slots.length<5&&mean-lv[0][1]>70)slots.push([lv[0][0],'weak'])}
 const last=s=>G.reduce((a,g)=>g.skill===s?Math.max(a,of(g.id,dawn).at(-1)?.[0]||0):a,0);
 for(const s of mix(ALL).sort((a,b)=>last(a)-last(b)))if(slots.length<6&&!slots.some(q=>q[0]===s))slots.push([s,'']);
 for(const s of mix(ALL))if(slots.length<6)slots.push([s,'']);
 const y=addDays(k,-1),used=new Set(),seen=id=>of(id,dawn).some(p=>day(p[0])===y);
 // for a weak skill, out of four games drawn, take the one that needs it most. A game never tried counts as middling
 return mix(slots.slice(0,6)).map(([s,why])=>{let o=mix(G.filter(g=>g.skill===s&&!used.has(g.id)));if(!o.length)o=mix(G.filter(g=>!used.has(g.id)));const f=o.filter(g=>!seen(g.id));if(f.length)o=f;if(why==='weak')o=o.slice(0,4).sort((a,b)=>(gs(a.id,dawn)??450)-(gs(b.id,dawn)??450));used.add(o[0].id);return[o[0].id,why]})};
const today=()=>{const k=day();if(me.today?.d!==k){const b=build(k);me.today={d:k,list:b.map(x=>x[0]),why:Object.fromEntries(b.filter(x=>x[1]).map(x=>[by(x[0]).skill,x[1]]))}}const l=[...new Set(me.today.list)].filter(by);me.today.list=l.length<6?[...l,...build(k).map(x=>x[0]).filter(x=>!l.includes(x))].slice(0,6):l;return me.today.list};
const doneToday=id=>{const k=day(),a=of(id).filter(p=>day(p[0])===k);return a.length?Math.max(...a.map(p=>p[2])):null};
const swap=i=>{const l=[...today()],g=by(l[i]),o=G.filter(x=>x.skill===g.skill&&!l.includes(x.id)&&doneToday(x.id)==null);if(!o.length)return false;const all=G.filter(x=>x.skill===g.skill),at=all.indexOf(g);l[i]=[...all.slice(at+1),...all.slice(0,at)].find(x=>o.includes(x)).id;setMe({today:{...me.today,list:l}});return true};
// why a game is in today's six: 'goal' the player chose the skill, 'weak' it is their lowest, '' it was that skill's turn
const why=id=>me.today?.why?.[by(id).skill]||'';
const lowest=()=>ALL.map(s=>[s,level(s)]).filter(v=>v[1]!=null).sort((a,b)=>a[1]-b[1])[0]?.[0]||null;
const lastPlay=id=>of(id).at(-1)?.[0]||0,slip=id=>{const a=of(id);return a.length<2?0:1-worth(a.at(-1))/Math.max(...a.map(worth))};
const extra={
 grow:s=>Engine.shuffle(G.filter(g=>g.skill===s)).slice(0,4),                                       // four games of one skill
 fresh:()=>Engine.shuffle(G).sort((a,b)=>lastPlay(a.id)-lastPlay(b.id)).slice(0,3),                 // never played, or longest ago
 rematch:()=>Engine.shuffle(G).sort((a,b)=>slip(b.id)-slip(a.id)||lastPlay(b.id)-lastPlay(a.id)).slice(0,3),   // furthest below your own best
 relay:()=>Engine.shuffle(G.filter(g=>g.spark)).slice(0,5)                                           // five short legs, one score
};
// ---- a friend's score as a code to type in: the game, the score, and a letter that catches typing mistakes
const chk=t=>[...t].reduce((a,c,i)=>(a+c.charCodeAt(0)*(i+3))%23,0),LET='ABCDEFGHJKLMNPQRSTVWXYZ';
const code=(id,n)=>{const t=id.toUpperCase()+'-'+Math.max(1,Math.round(n/5)).toString(36).toUpperCase();return t+LET[chk(t)]};
const read1=t=>{const m=t.replace(/[^A-Z0-9-]/g,'').match(/^([A-Z]+)-?([0-9A-Z]{1,6})([A-Z])$/);if(!m)return null;
 // without the dash the game's name still tells where the score starts
 for(const g of G){const id=g.id.toUpperCase(),all=m[1]+m[2]+m[3];if(!all.startsWith(id))continue;const n=all.slice(id.length,-1);if(!n||!/^[0-9A-Z]{1,6}$/.test(n))continue;if(LET[chk(id+'-'+n)]===all.at(-1))return{id:g.id,score:parseInt(n,36)*5}}return null};
// people paste the whole message, and type the letter O for a zero or I for a one, so those are tried too
const decode=t=>{const s=String(t).toUpperCase().replace(/[\u2010-\u2015\u2212]/g,'-'),fix=(c,f)=>c.replace(/-(.+)(.)$/,(_,n,l)=>'-'+f(n)+l);
 for(const c of[s,...[...s.matchAll(/[A-Z]+ ?- ?[0-9A-Z]{2,7}(?![0-9A-Z])/g)].map(m=>m[0].replace(/ /g,''))]){const d=read1(c)||read1(fix(c,n=>n.replace(/O/g,'0').replace(/I/g,'1')))||read1(fix(c,n=>n.replace(/0/g,'O').replace(/1/g,'I')));if(d)return d}return null};
// ---- a copy to keep: everything as text, and back again. Loading adds to what is here and never takes away
const copy=()=>JSON.stringify({app:'sixfold',me:{...me,duel:null},plays});
const load=t=>{const j=readable(t);if(!j||!Array.isArray(j.plays))return null;const add=clean(j.plays),n=plays.length;if(!add.length)return 0;
 if(!n)me.marks=j.me?.marks>0?+j.me.marks:Date.now();me.resetAt=Math.min(me.resetAt,Math.min(...add.map(p=>p[0]))-1);plays=merge(plays,add);
 setMe(me.setup?{}:{setup:true,goals:tidy(j.me||{}).goals});pushPlays([...new Set(plays.filter(p=>p[6]===dev).map(p=>mk(p[0])))]);return plays.length-n};
window.Store={RANKS,STEP,RELAY,ALL,by,worth,run,why,level,lowest,code,decode,copy,load,relay:()=>of(RELAY),addRelay:n=>{plays.push([Date.now(),RELAY,n,0,0,0,dev]);saveLocal();pushPlays([mk(Date.now())])},day,addDays,of,rank,gs,skill,skills,total,days,streak,awards,today,doneToday,swap,extra,setMe,connect,
 get me(){return me},get plays(){return plays},get sync(){return saved||sync==='synced'?sync:'lost'},get trouble(){return trouble},on:f=>subs.push(f),
 best:id=>Math.max(0,...of(id).map(p=>p[2])),
 add(id,r){const p=[Date.now(),id,r.score,r.right,r.wrong,r.best,dev];plays.push(p);saveLocal();pushPlays([mk(p[0])]);return p},
 reset(){plays=[];setMe({resetAt:Date.now(),today:null});put('-last',null);put('-damaged',null)}};   // cleared means cleared: no old copy stays
}
