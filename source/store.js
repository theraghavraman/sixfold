// What the app remembers. Every number on screen is worked out from the list of finished games, so nothing can drift.
// It is kept on this device at once, and in the page's private database for the signed-in player when there is one.
{
const KEY='sixfold-v1',{G}=Engine,{SIX}=Art,by=id=>G.find(g=>g.id===id);
const RANKS=['Starter','Learner','Steady','Skilled','Expert','Master','Champion'],STEP=[.35,.5,.65,.8,1,1.2];
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const addDays=(k,n)=>{const[y,m,d]=k.split('-').map(Number);return day(new Date(y,m-1,d+n,12).getTime())};
let me={goals:[],setup:false,sound:true,resetAt:0,today:null,at:0},plays=[],saved=true;const subs=[];
// a damaged save should cost as little as possible, so anything unreadable goes back to its default
const tidy=m=>({...m,goals:(Array.isArray(m.goals)?m.goals:[]).filter(s=>SIX.includes(s)||s==='coordination').slice(0,3),setup:!!m.setup,sound:m.sound!==false,at:+m.at||0,resetAt:m.resetAt<=Date.now()?m.resetAt:0,today:Array.isArray(m.today?.list)?m.today:null});
const clean=a=>(Array.isArray(a)?a:[]).filter(p=>Array.isArray(p)&&typeof p[0]==='number'&&by(p[1])&&Number.isFinite(p[2]));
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
const takeMe=d=>{if(d&&(d.at>me.at||(d.setup&&!me.setup)))me=tidy({...me,...d});else if(d&&d.resetAt>me.resetAt)me.resetAt=d.resetAt};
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
// ranks only go up: beat the next mark twice in a row
const rank=(id,till)=>{let r=0,once=false;const t=by(id).target;for(const p of of(id,till)){if(r>=6)break;if(p[2]>=t*STEP[r]){if(once){r++;once=false}else once=true}else once=false}return{r,once,next:r<6?Math.round(t*STEP[r]/50)*50:null}};
// a game's score out of 1,000 leans on the last five plays, newest most
const gs=(id,till)=>{const a=of(id,till).slice(-5);if(!a.length)return null;let s=0,w=0;a.forEach((p,i)=>{s+=p[2]*(i+1);w+=i+1});return Math.round(1000*(1-Math.exp(-1.1*s/w/by(id).target)))};
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
const skill=(s,till)=>avg(G.filter(g=>g.skill===s).map(g=>gs(g.id,till)).filter(v=>v!=null));
const skills=till=>Object.fromEntries([...SIX,'coordination'].map(s=>[s,skill(s,till)]));
const total=till=>avg(G.map(g=>gs(g.id,till)).filter(v=>v!=null));
const days=()=>{const m={};for(const p of plays){const k=day(p[0]);m[k]=(m[k]||0)+1}return m};
const streak=()=>{const d=days();let k=day(),n=0;if(!d[k])k=addDays(k,-1);while(d[k]){n++;k=addDays(k,-1)}return n};
// three things to aim for in each game
const awards=id=>{const a=of(id);return[{t:'10 right in a row',ok:a.some(p=>p[5]>=(by(id).rounds?6:10))},{t:'A game with no mistakes',ok:a.some(p=>p[4]===0&&p[3]>=4)},{t:'Reach '+by(id).target.toLocaleString('en'),ok:a.some(p=>p[2]>=by(id).target)}].map((x,i)=>i===0&&by(id).rounds?{...x,t:'6 right in a row'}:x)};

// ---- the daily workout: six games, more from the skills the player chose
const seeded=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
const build=k=>{const r=seeded(k+'six'),mix=a=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]),goals=me.goals,slots=[...goals];if(goals.length)slots.push(mix(goals)[0]);for(const s of mix([...SIX,'coordination'].filter(s=>!goals.includes(s))))if(slots.length<6)slots.push(s);for(const s of mix(goals))if(slots.length<6)slots.push(s);
 const y=addDays(k,-1),used=new Set(),seen=id=>of(id).some(p=>day(p[0])===y);
 return mix(slots).map(s=>{const o=mix(G.filter(g=>g.skill===s&&!used.has(g.id))),g=o.find(g=>!seen(g.id))||o[0]||mix(G.filter(g=>!used.has(g.id)))[0];used.add(g.id);return g.id})};
const today=()=>{const k=day();if(me.today?.d!==k)me.today={d:k,list:build(k)};const l=[...new Set(me.today.list)].filter(by);me.today.list=l.length<6?[...l,...build(k).filter(x=>!l.includes(x))].slice(0,6):l;return me.today.list};
const doneToday=id=>{const k=day(),a=of(id).filter(p=>day(p[0])===k);return a.length?Math.max(...a.map(p=>p[2])):null};
const swap=i=>{const l=[...today()],g=by(l[i]),o=G.filter(x=>x.skill===g.skill&&!l.includes(x.id)&&doneToday(x.id)==null);if(!o.length)return false;const all=G.filter(x=>x.skill===g.skill),at=all.indexOf(g);l[i]=[...all.slice(at+1),...all.slice(0,at)].find(x=>o.includes(x)).id;setMe({today:{d:day(),list:l}});return true};
const extra={
 break:()=>Engine.shuffle(G.filter(g=>g.secs&&g.secs<61)).slice(0,3),
 memory:()=>Engine.shuffle(G.filter(g=>g.skill==='memory')).slice(0,5),
 weak:()=>{const v=skills(),s=[...SIX,'coordination'].filter(x=>v[x]!=null).sort((a,b)=>v[a]-v[b])[0]||'memory';return Engine.shuffle(G.filter(g=>g.skill===s)).slice(0,4)},
 low:()=>Engine.shuffle(G).sort((a,b)=>rank(a.id).r-rank(b.id).r).slice(0,4),
 full:()=>[...SIX,'coordination'].map(s=>Engine.pick(G.filter(g=>g.skill===s)))
};
window.Store={RANKS,STEP,by,day,addDays,of,rank,gs,skill,skills,total,days,streak,awards,today,doneToday,swap,extra,setMe,connect,
 get me(){return me},get plays(){return plays},get sync(){return saved||sync==='synced'?sync:'lost'},get trouble(){return trouble},on:f=>subs.push(f),
 best:id=>Math.max(0,...of(id).map(p=>p[2])),
 add(id,r){const p=[Date.now(),id,r.score,r.right,r.wrong,r.best,dev];plays.push(p);saveLocal();pushPlays([mk(p[0])]);return p},
 reset(){plays=[];setMe({resetAt:Date.now(),today:null});put('-last',null);put('-damaged',null)}};   // cleared means cleared: no old copy stays
}
