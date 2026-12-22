// the letters dealt in the two spelling games always allow plenty of real words
const {boot,sleep}=require('./h'),assert=require('assert');(async()=>{const {w,errs}=boot();const D=new Set();let p='';for(const m of w.WORDS.matchAll(/(\d)([a-z]*)/g)){p=p.slice(0,+m[1])+m[2];D.add(p)}
assert(D.size>100000,'the dictionary unpacks');for(const x of['cat','planet','stone'])assert(D.has(x),x);
const fit=(l,max)=>[...D].filter(x=>{if(x.length>max)return false;const c=[...l];return[...x].every(k=>{const i=c.indexOf(k);if(i<0)return false;c.splice(i,1);return true})});
let low=Infinity;for(const id of['crate','seven'])for(let r=0;r<6;r++){w.Engine.play(w.Store.by(id),0,w.document.getElementById('app'),()=>{});for(let i=0;i<200&&!w.document.getElementById('over').hidden;i++)await sleep(5);const cu=w.Engine.cur;cu.tick(16);cu.tick(16);const l=cu.c.ans.letters(),f=fit(l,7);low=Math.min(low,f.length);assert(f.length>=20,`${id} dealt ${l.join('')}, only ${f.length} words`);
 const s0=cu.c.score;cu.c.ans.type(f.find(x=>x.length===5)||f[0]);assert(cu.c.score>s0,id+' scores a real word')}
console.log('words ok, fewest words in a deal:',low,'script errors:',errs.length);process.exit(errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
