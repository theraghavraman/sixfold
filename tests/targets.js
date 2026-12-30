// Works out how many points each game's target should be. A target is what a practised player gets on a normal day:
// it is the Expert mark. A first try should land somewhere between Learner and Skilled.
//
// npm run targets                     what the practice bot suggests
// npm run targets -- scores/*.json    what real players' saved copies suggest (You, Save a copy), bot where there are too few
// add --write to put the answers in source/targets.js
const {boot,sleep}=require('./h'),bot=require('./bot'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),os=require('os');
const OUT=path.join(__dirname,'../source/targets.js'),mid=a=>{a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const nice=v=>{const s=v<3000?100:v<10000?250:v<30000?500:1000;return Math.max(s,Math.round(v/s)*s)};
const PLAYERS=8;   // fewer people than this say too little about a game
async function one(w,g,rank,skill){bot.used.clear();let res=null;w.Engine.play(g,rank,w.document.getElementById('app'),x=>{res=x});await sleep(4);w.document.getElementById('okb')?.click();
 for(let i=0;i<300&&!w.document.getElementById('over').hidden;i++)await sleep(4);
 const cu=w.Engine.cur,c=cu.c,b=bot(w,g.id,c,{skill});let t=0;while(w.Engine.cur===cu&&t<400){cu.tick(16);b(.016);t+=.016;if(c.g.secs?t>g.secs+.1:c.el.classList.contains('done'))break}
 for(let i=0;i<100&&!res;i++){w.document.querySelector('[data-n]')?.click();await sleep(5)}return res?.score||0}
async function part(ids,n){const {w}=boot(),o={};for(const id of ids){const g=w.Store.by(id),a=[],b=[];for(let i=0;i<n;i++){a.push(await one(w,g,0,1));b.push(await one(w,g,4,1.15))}o[id]=[mid(a),mid(b)]}process.stdout.write(JSON.stringify(o));process.exit()}
async function main(){const files=process.argv.slice(2).filter(a=>!a.startsWith('--')),{w}=boot(),G=w.Engine.G,ids=G.map(g=>g.id),N=os.cpus().length;
 const real={},seen=new Set();for(const f of files){const j=JSON.parse(fs.readFileSync(f,'utf8')),by={};for(const p of j.plays||[])(by[p[1]]??=[]).push(p[2]);const key=JSON.stringify((j.plays||[]).slice(0,5));if(seen.has(key))continue;seen.add(key);for(const id in by)if(by[id].length>=3)(real[id]??=[]).push(mid(by[id].slice(-5)))}
 const got=Object.assign({},...await Promise.all(Array.from({length:N},(_,k)=>new Promise(done=>{const p=spawn(process.execPath,[__filename,'--part',ids.filter((_,i)=>i%N===k).join(','),'15']);let o='';p.stdout.on('data',d=>o+=d);p.stderr.pipe(process.stderr);p.on('close',()=>done(JSON.parse(o||'{}')))}))));
 const T={};for(const g of G){const r=(real[g.id]||[]).sort((a,b)=>a-b),[first,later]=got[g.id];
  // real people: three in four are below the target. The bot: its practised self is at the target, and its first try well below
  const from=r.length>=PLAYERS?'players':'bot';T[g.id]=nice(from==='players'?r[Math.floor(r.length*.75)]:Math.max(later,first/.7));
  console.log(g.id.padEnd(10),String(g.target).padStart(7),'->',String(T[g.id]).padStart(7),' first try',(first/T[g.id]).toFixed(2),' practised',(later/T[g.id]).toFixed(2),from+(r.length?' ('+r.length+' people)':''))}
 if(process.argv.includes('--write')){fs.writeFileSync(OUT,'// The score a practised player gets in each game: the Expert mark. Made by tests/targets.js (npm run targets -- --write)\nwindow.TARGETS='+JSON.stringify(T).replace(/"(\w+)":/g,'$1:')+';\n');console.log('source/targets.js written')}process.exit()}
const i=process.argv.indexOf('--part');i>0?part(process.argv[i+1].split(','),+process.argv[i+2]):main();
