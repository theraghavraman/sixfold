// make sliding-stone boards for Gatehouse and keep those whose shortest solution (in slides) is known
const fs=require('fs');const R=n=>Math.floor(Math.random()*n);
const cells=b=>Array.from({length:b.n},(_,i)=>(b.y+(b.h?0:i))*6+b.x+(b.h?i:0));
function solve(bl){const key=p=>p.join(''),st=bl.map(b=>b.h?b.x:b.y);let q=[st];const seen=new Map([[key(st),0]]);let d=0;
 while(q.length&&seen.size<14000){const nx=[];d++;for(const p of q){const g=new Uint8Array(36);bl.forEach((b,i)=>cells({...b,x:b.h?p[i]:b.x,y:b.h?b.y:p[i]}).forEach(c=>g[c]=1));
   for(let i=0;i<bl.length;i++){const b=bl[i],at=v=>b.h?b.y*6+v:v*6+b.x;for(const s of[-1,1]){let v=p[i];for(;;){const e=s<0?v-1:v+b.n;if(e<0||e>5||g[at(e)])break;v+=s;if(i===0&&v===4)return d;const r=[...p];r[i]=v;const k=key(r);if(!seen.has(k)){seen.set(k,d);nx.push(r)}}}}}q=nx}return null}
const got=new Map(),t0=Date.now(),by={};
while(Date.now()-t0<40000){const bl=[{n:2,h:true,x:R(3),y:2}],g=new Uint8Array(36);cells(bl[0]).forEach(c=>g[c]=1);const want=5+R(8);for(let t=0;t<80&&bl.length<want;t++){const h=Math.random()<.42,n=Math.random()<.68?2:3,b={n,h,x:R(h?7-n:6),y:R(h?6:7-n)};if(h&&b.y===2)continue;const c=cells(b);if(c.some(i=>g[i]))continue;c.forEach(i=>g[i]=1);bl.push(b)}
 const d=solve(bl);if(!d||d<2||d>14||(by[d]||0)>=(d<9?8:12))continue;const s=Array(36).fill('.');bl.forEach((b,i)=>cells(b).forEach(c=>s[c]=String.fromCharCode(65+i)));const k=s.join('');if(got.has(k))continue;got.set(k,d);by[d]=(by[d]||0)+1}
const l=[...got].sort((a,b)=>a[1]-b[1]);console.log(l.length,by);
fs.writeFileSync(__dirname+'/../source/gates.js','// Boards for Gatehouse, easiest first. Made and solved by tests/mkgates.js.\nwindow.GATES="'+l.map(x=>x[0]).join(' ')+'";\n');
