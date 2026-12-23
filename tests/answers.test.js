// works out the right answer from what is on screen, and checks the game agrees
const {boot,sleep,press}=require('./h'),assert=require('assert');
const val=t=>{const m=t.match(/^(\d+)([+−×÷])(\d+)$/);if(!m)return+t.replace('−','-');const a=+m[1],b=+m[3];return{'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[m[2]]};
const INKS={'#d3341f':'red','#2456dd':'blue','#1b7a43':'green','#7741cf':'purple','#17292d':'black'};
(async()=>{const {w,errs}=boot(),L=w.Engine.lang,D=w.Art,n={};const label=e=>e.getAttribute('aria-label');
 const both=(p,q)=>p.some(a=>q.some(b=>L.NEAR.some(k=>k.includes(a)&&k.includes(b))));
 const read={
  bigger:(c,ok)=>{const v=[...c.el.querySelectorAll('.tap')].map(label).map(val);assert(v.every(Number.isInteger),'not whole numbers '+v);assert.equal(v.filter(x=>x===Math.max(...v)).length,1,'a tie in '+v);assert.equal(val(label(ok)),Math.max(...v))},
  rising:(c,ok)=>{const v=[...c.el.querySelectorAll('.tap')].filter(e=>!e.done).map(label).map(val);assert.equal(val(label(ok)),Math.min(...v));assert.equal(new Set(v).size,v.length,'two bubbles are equal')},
  ink:(c,ok)=>{const t=[...c.el.querySelectorAll('#cd text')];assert.equal(label(ok),t[1].textContent===INKS[t[3].getAttribute('fill')]?'Yes':'No')},
  depart:(c,ok)=>{const m=c.el.textContent.match(/(\d+) \+ (\d+) = (\d+)/);if(m)assert.equal(label(ok),+m[1]+ +m[2]===+m[3]?'Yes':'No');else return false},
  twins:(c,ok)=>{const q=c.el.querySelector('text').textContent,o=[...c.el.querySelectorAll('.tap')].map(label),of=x=>L.TW.find(p=>p.includes(x)),me=of(q);assert(me.includes(label(ok)));assert.equal(new Set(o).size,4);for(const x of o)if(x!==label(ok)){assert(!me.includes(x),q+' has two answers');assert(!both(me,of(x)),`${q}: ${label(ok)} or ${x}?`)}}
 };
 // pairs a careful reader could argue about must be kept apart
 for(const[a,b]of[['odd','funny'],['calm','soothe'],['repair','right'],['gift','show'],['choose','gather'],['speak','talkative']]){const f=x=>L.TW.find(p=>p.includes(x));assert(both(f(a),f(b)),`${f(a)} and ${f(b)} can meet`)}
 for(const id in read)for(const rk of[0,3,6]){w.Engine.play(w.Store.by(id),rk,w.document.getElementById('app'),()=>{});await sleep(5);w.document.getElementById('okb')?.click();for(let i=0;i<300&&!w.document.getElementById('over').hidden;i++)await sleep(5);
  const cu=w.Engine.cur,c=cu.c;let last='',k=0;for(let i=0;i<9000&&w.Engine.cur===cu&&!c.el.classList.contains('done')&&k<150;i++){cu.tick(16);const ok=c.ans.ok?.();if(!ok)continue;const now=c.el.textContent+label(ok);if(now!==last){last=now;try{if(read[id](c,ok)!==false)k++}catch(e){throw new Error(`${id} at rank ${rk}: ${e.message}`)}}if(i%6===0)press(w,ok)}w.Engine.stop();n[id]=(n[id]||0)+k}
 assert(Object.values(n).every(v=>v>20),'too few questions seen '+JSON.stringify(n));assert.equal(errs.length,0,errs[0]);
 console.log('answers ok, '+Object.values(n).reduce((a,b)=>a+b)+' questions worked out separately');process.exit()})().catch(e=>{console.error(e.message);process.exit(1)});
