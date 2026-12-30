// the word lists: nothing twice, twins that are twins, opposites that are opposites, joins that are words, themes that fit
const assert=require('assert'),{boot}=require('./h'),{close,anti}=require('./mkpairs');const {w}=boot(),P=w.PAIRS,D=w.Engine.lang.words();
// right, but WordNet does not list them that way
const OK=new Set(require('./pairs-ok.json'));
const odd=[];for(const k of['same','opposite']){const all=P[k].flat();assert.equal(new Set(all).size,all.length,k+' has a word twice: '+all.filter((x,i)=>all.indexOf(x)!==i));for(const p of P[k]){assert.equal(p.length,2,p.join());if(!OK.has(p.join(' '))&&!(k==='same'?close(...p):anti(...p)))odd.push(k+': '+p.join(' '))}}
for(const p of P.join)if(p[0].length+p[1].length<=8)assert(D.has(p.join('')),p.join('')+' is not a word');
for(const h of P.hunt){assert(h.length>=4,h+' is short');for(const x of h)assert(/^[a-z]{3,8}$/.test(x),x)}
assert(P.same.length>200&&P.opposite.length>130&&P.join.length>100&&P.hunt.length>30);
// a full board can always be dealt, at every level
for(let lv=0;lv<13;lv++){for(const[k,n]of[['same',5],['opposite',5]]){const l=w.Engine.lang.reach(P[k],lv).filter(p=>p.every(x=>x.length<11));for(let t=0;t<200;t++){const b=[];for(const p of w.Engine.shuffle(l)){if(b.length<n&&b.every(q=>!w.Engine.lang.clash(k,p,q)))b.push(p)}assert.equal(b.length,n,k+' runs short at level '+lv)}
 if(k==='same')for(const t of l)assert(l.filter(p=>p!==t&&!w.Engine.lang.clash(k,p,t)).length>=12,t+' has too few wrong answers')}}
if(process.argv.includes('--odd'))console.log(odd.join('\n'));else assert.deepEqual(odd,[],'WordNet does not back these. If they are right, add them to tests/pairs-ok.json');
console.log(`pairs ok: ${P.same.length} twins, ${P.opposite.length} opposites, ${P.join.length} joins, ${P.hunt.length} themes`);process.exit();
