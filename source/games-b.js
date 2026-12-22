// Problem solving, mental agility, language, emotion and coordination games.
{
const {G,R,pick,shuffle}=Engine,{SHAPE,at,T,INK,face,otter,fish,firefly,ember}=Art;
const ttl=(c,t)=>{let e=c.el.querySelector('.ttl');if(!e){e=c.add('');e.classList.add('ttl')}e.innerHTML=T(180,38,t,20,c.k.on,600)};
const tileT=(x,y,w,h,t,f,lip,z,ink=INK,extra='')=>`<rect x="${x}" y="${y+4}" width="${w}" height="${h}" rx="14" fill="${lip}"/><g class="cap"><rect class="face" x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${f}"/>${T(x+w/2,y+h/2+z*.36,t,z,ink)}${extra}</g>`;

// ---- problem solving
G.push({id:'rising',name:'Rising Order',skill:'problem',secs:60,spark:true,target:12000,blurb:'Pop the bubbles from lowest to highest',
 how:['Every bubble holds a number.','Pop them in order, lowest first.','Minus numbers and small sums turn up as you improve.'],
 run(c){c.base=40;c.auto=0;const deal=()=>{const L=c.lv,n=Math.min(9,4+Math.floor(L/2)),neg=L>1,sum=L>3,used=new Set(),it=[];while(it.length<n){const v=neg?R(30+L*4)-10:1+R(15+L*5);if(used.has(v))continue;used.add(v);let t=String(v).replace('-','−');if(sum&&Math.random()<.35){const a=1+R(9);t=v-a>=0?`${v-a}+${a}`:`${v+a<0?0:v+a}−${a}`;if(eval2(t)!==v)t=String(v).replace('-','−')}it.push({v,t})}
   const nx=3,ny=Math.ceil(n/nx),cy=370/ny,spots=shuffle([...Array(nx*ny).keys()]);c.draw(T(180,38,'Lowest first',20,'#fff',600)+it.map((o,i)=>{const r=Math.min(49,cy*.44)*(.82+Math.random()*.18),x=10+(spots[i]%3+.5)*113+R(14)-7,y=58+(Math.floor(spots[i]/3)+.5)*cy+R(14)-7;o.x=x;o.y=y;return `<g class="bub"><g class="float" style="animation-delay:${-R(3000)}ms"><circle cx="${x+2}" cy="${y+5}" r="${r}" fill="${c.k.d}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${x-r*.68} ${y-r*.3}A${r*.74} ${r*.74} 0 0 1 ${x-r*.2} ${y-r*.71}" stroke="${c.k.l}" stroke-width="5" fill="none" stroke-linecap="round"/>${T(x,y+(o.t.length>3?7:10),o.t,o.t.length>3?21:29,c.k.d)}</g></g>`}).join(''));
   const es=[...c.el.querySelectorAll('.bub')],ord=[...it.keys()].sort((a,b)=>it[a].v-it[b].v);let p=0;const set=()=>c.ans={ok:()=>es[ord[p]],no:()=>es[ord[p+1]??-1]||null};set();
   es.forEach((e,i)=>c.tap(e,()=>{if(e.done)return;if(i===ord[p]){e.done=true;e.classList.add('popd');c.good(it[i].x,it[i].y,1+p*.08);p++;if(p===n){c.lv=Math.min(12,c.lv+1);c.ans={};c.after(260,deal)}else set()}else{c.bad(it[i].x,it[i].y,'Not yet');c.lv=Math.max(0,c.lv-1)}},it[i].t))};deal()}});
const eval2=t=>{const m=t.match(/^(\d+)([+−])(\d+)$/);return m?(m[2]==='+'?+m[1]+ +m[3]:m[1]-m[3]):+t.replace('−','-')};

const clue=a=>{const o=[];let r=0;for(const v of a){if(v)r++;else if(r){o.push(r);r=0}}if(r)o.push(r);return o.length?o:[0]};
// count the ways a clue set can be filled, stopping at two
const PAT={};const pats=(n,cl)=>{const t=PAT[n]??=(()=>{const m={};for(let b=0;b<1<<n;b++){const a=[...Array(n).keys()].map(i=>b>>i&1);(m[clue(a).join()]??=[]).push(a)}return m})();return t[cl.join()]||[]};
const solve=(n,rows,cols)=>{let k=0;const rp=rows.map(r=>pats(n,r)),cp=cols.map(q=>pats(n,q)),go=(y,cs)=>{if(k>1)return;if(y===n){k++;return}for(const r of rp[y]){const nx=cs.map((ps,x)=>ps.filter(p=>p[y]===r[x]));if(nx.every(p=>p.length))go(y+1,nx)}};go(0,cp);return k};
const nono=n=>{for(;;){const g=[...Array(n)].map(()=>[...Array(n)].map(()=>Math.random()<.58?1:0)),rows=g.map(clue),cols=g[0].map((_,x)=>clue(g.map(r=>r[x])));if(rows.some(r=>r[0]===0)&&n<5)continue;if(solve(n,rows,cols)===1)return{g,rows,cols}}};
G.push({id:'picture',name:'Picture Squares',skill:'problem',secs:150,target:1600,blurb:'Fill the grid from the clues at its edges',
 how:['Each number is a run of filled squares in that row or column.','Tap once to fill. Tap again to mark a square empty.','No guessing needed: every grid has one answer.'],
 run(c){c.base=100;c.auto=0;const deal=()=>{const n=Math.min(6,4+Math.floor(c.lv/2)),z=nono(n),lx=64,s=(328-lx)/n-5,ox=16+lx,oy=66+n*7,v=[...Array(n)].map(()=>Array(n).fill(0));
   c.draw(T(180,36,'Fill in every run',20,'#fff',600)+z.rows.map((r,y)=>`<text class="clr" x="${ox-10}" y="${oy+y*(s+5)+s/2+7}" text-anchor="end" font-size="20" font-weight="700" fill="#fff">${r.join(' ')}</text>`).join('')+z.cols.map((r,x)=>`<g class="clc">${r.map((q,i)=>T(ox+x*(s+5)+s/2,oy-10-(r.length-1-i)*20,q,19)).join('')}</g>`).join('')+[...Array(n*n).keys()].map(i=>{const x=ox+(i%n)*(s+5),y=oy+Math.floor(i/n)*(s+5);return `<g class="cell"><rect class="face" x="${x}" y="${y}" width="${s}" height="${s}" rx="8" fill="${c.k.d}"/><circle class="dot" cx="${x+s/2}" cy="${y+s/2}" r="4" fill="#fff" opacity="0"/></g>`}).join(''));
   const es=[...c.el.querySelectorAll('.cell')],rt=[...c.el.querySelectorAll('.clr')],ct=[...c.el.querySelectorAll('.clc')];let open=true;
   const chk=()=>{let all=true;for(let i=0;i<n;i++){const a=clue(v[i].map(q=>+(q===1))).join()===z.rows[i].join(),b=clue(v.map(r=>+(r[i]===1))).join()===z.cols[i].join();rt[i].style.opacity=a?.38:1;ct[i].style.opacity=b?.38:1;all&&=a&&b}return all};chk();
   const next=()=>es.find((e,i)=>z.g[Math.floor(i/n)][i%n]===1&&v[Math.floor(i/n)][i%n]!==1);c.ans={ok:next};
   es.forEach((e,i)=>c.tap(e,()=>{if(!open)return;const y=Math.floor(i/n),x=i%n;v[y][x]=(v[y][x]+1)%3;e.querySelector('.face').setAttribute('fill',v[y][x]===1?'#ffe27a':c.k.d);e.querySelector('.dot').setAttribute('opacity',v[y][x]===2?.8:0);Engine.Snd.tone(v[y][x]===1?520:380,.06,'triangle',.08);
    if(chk()){open=false;c.ans={};c.good(180,oy-34,n*n*.16);c.lv=Math.min(12,c.lv+1);c.el.classList.add('win');c.after(900,()=>{c.el.classList.remove('win');deal()})}},`Row ${Math.floor(i/n)+1}, column ${i%n+1}`))};deal()}});

G.push({id:'sums',name:'Make the Sum',skill:'problem',secs:60,target:4500,blurb:'Pick tiles that add up to the target',
 how:['A target number sits at the top.','Tap tiles that add up to it exactly.','Tap a tile again to let it go. Using more tiles scores more.'],
 run(c){c.base=70;c.auto=2;let v=[],sel=new Set(),tg=0,busy=false;const pos=i=>[34+(i%4)*76,136+Math.floor(i/4)*74];
  c.draw(`<rect x="110" y="14" width="140" height="78" rx="22" fill="${c.k.d}"/><g id="tg"></g><text id="sm" x="180" y="120" text-anchor="middle" font-size="18" font-weight="600" fill="${c.k.l}"></text><g id="tl"></g>`);const tl=c.el.querySelector('#tl'),tt=c.el.querySelector('#tg'),sm=c.el.querySelector('#sm');let sol=[];
  const rnd=()=>1+R(9);v=[...Array(16)].map(rnd);
  const aim=()=>{const k=2+(c.lv>1&&Math.random()<.6?1:0)+(c.lv>5&&Math.random()<.5?1:0);sol=shuffle([...v.keys()]).slice(0,k);tg=sol.reduce((a,i)=>a+v[i],0);tt.innerHTML=`<g class="in">${T(180,70,tg,46)}</g>`;c.ans={ok:()=>es[sol.find(i=>!sel.has(i))]};c.say('Target '+tg)};
  const es=v.map((_,i)=>{const e=c.add('',tl);c.tap(e,()=>hit(i),'Tile');return e});
  const paint=(i,fresh)=>{const[x,y]=pos(i);es[i].innerHTML=`<g class="${fresh?'in':''}">${tileT(x,y,68,64,v[i],sel.has(i)?'#ffe27a':'#fff',c.k.d,30)}</g>`;es[i].setAttribute('aria-label',v[i]+(sel.has(i)?', picked':''))};
  const total=()=>[...sel].reduce((a,i)=>a+v[i],0),show=()=>sm.textContent=sel.size>1?[...sel].map(i=>v[i]).join(' + ')+' = '+total():'';
  const hit=i=>{if(busy)return;sel.has(i)?sel.delete(i):sel.add(i);paint(i);show();const t=total();if(t===tg){busy=true;c.ans={};c.good(180,120,1+(sel.size-2)*.6);c.after(230,()=>{const u=[...sel];sel.clear();u.forEach(j=>{v[j]=rnd();paint(j,true)});show();busy=false;aim()})}else if(t>tg){busy=true;c.bad(180,120,'Too much');c.after(260,()=>{const u=[...sel];sel.clear();u.forEach(j=>paint(j));show();busy=false})}};
  v.forEach((_,i)=>paint(i));aim()}});

// ---- mental agility
const DIR={right:[1,0,0],left:[-1,0,180],up:[0,-1,-90],down:[0,1,90]},DN=['left','up','down','right'],ARW=r=>`<path d="M-13 0H11M2 -10L12 0L2 10" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${r})"/>`;
G.push({id:'shoal',name:'Shoal',skill:'agility',secs:45,spark:true,target:8500,blurb:'Blue fish and red fish want different answers',
 how:['Blue fish: answer with the way they face.','Red fish: answer with the way they swim.','Swipe, tap an arrow or use the arrow keys.'],
 run(c){c.base=55;let ans='right',open=false,col='blue',mv='right',gx=0,gy=0,start=null,spd=0;const pal={blue:['#2c5fe3','#1b3fa6'],red:['#dc4429','#8f2110']};
  c.draw(`<clipPath id="tank"><rect x="16" y="52" width="328" height="296" rx="26"/></clipPath><rect x="16" y="52" width="328" height="296" rx="26" fill="#ffe6a8"/><g clip-path="url(#tank)"><path d="M0 300Q60 280 120 300T240 300T360 300V360H0Z" fill="#fdd57c"/><g id="sh"></g></g>`);const sh=c.el.querySelector('#sh');ttl(c,'');
  const bt=c.choices(DN.map(d=>({svg:ARW(DIR[d][2]),label:d,v:d})),d=>answer(d),368,56);
  const deal=()=>{const L=c.lv;col=L<1?'blue':pick(['blue','red']);if(L===0&&c.right>2)col='red';const f=pick(DN);mv=Math.random()<.25?f:pick(DN);ans=col==='blue'?f:mv;const p=pal[col],off=shuffle([[-70,-46],[70,-46],[-70,46],[70,46],[0,-84],[0,84]]).slice(0,Math.min(6,2+Math.floor(L/2)));
   sh.innerHTML=`<g class="in">${[[0,0],...off].map(([x,y])=>at(x,y,fish(...p),1.250,0).replace(/translate\([^)]*\)/,`translate(${x} ${y}) rotate(${DIR[f][2]})${f==='left'?' scale(1 -1)':''}`)).join('')}</g>`;gx=180-DIR[mv][0]*45;gy=196-DIR[mv][1]*45;spd=42+L*3;open=true;ttl(c,col==='blue'?'Blue: which way do they face?':'Red: which way do they swim?');c.ans={ok:()=>bt[DN.indexOf(ans)],no:()=>bt[(DN.indexOf(ans)+1)%4]}};
  c.frame(dt=>{gx+=DIR[mv][0]*spd*dt/1000;gy+=DIR[mv][1]*spd*dt/1000;if(gx>410)gx=-50;if(gx<-50)gx=410;if(gy>400)gy=0;if(gy<0)gy=400;sh.setAttribute('transform',`translate(${gx.toFixed(1)} ${gy.toFixed(1)})`)});
  const answer=d=>{if(!open)return;open=false;c.ans={};d===ans?c.good(180,90):c.bad(180,90);c.after(130,deal)};
  c.drag((e,t)=>{const p=c.pt(e);if(t==='pointerdown')start=p.y<355?p:null;else if(t==='pointermove'&&start){const x=p.x-start.x,y=p.y-start.y;if(Math.hypot(x,y)>26){start=null;answer(Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up')}}else if(t!=='pointermove')start=null});
  c.keys({arrowleft:()=>answer('left'),arrowright:()=>answer('right'),arrowup:()=>answer('up'),arrowdown:()=>answer('down')});deal()}});

G.push({id:'ink',name:'True Ink',skill:'agility',secs:45,spark:true,target:8500,blurb:'Read one word, look at the other',
 how:['Read what the top word says.','Look at the ink of the bottom word, not what it says.','Do the two agree? Yes or no.'],
 run(c){c.base=55;const C={red:'#d3341f',blue:'#2456dd',green:'#1b7a43',purple:'#7741cf',black:'#17292d'};let truth=false,open=false;c.draw('<g id="cd"></g>');const cd=c.el.querySelector('#cd');ttl(c,'Does the top word name the bottom ink?');c.el.querySelector('.ttl text').setAttribute('font-size','17');
  const bt=c.choices([{t:'No',v:0},{t:'Yes',v:1}],a=>answer(!!a));const card=(y,t,f,l)=>`<rect x="46" y="${y+6}" width="268" height="116" rx="26" fill="${c.k.d}"/><rect x="46" y="${y}" width="268" height="116" rx="26" fill="#fff"/>${T(180,y+28,l,15,'#4a5c60',600)}${T(180,y+82,t,46,f)}`;
  const deal=()=>{const N=Object.keys(C).slice(0,Math.min(5,3+Math.floor(c.lv/3)));truth=Math.random()<.5;const w=pick(N),i2=truth?w:pick(N.filter(q=>q!==w)),i1=c.lv<1?'black':pick(Object.keys(C)),w2=pick(N.filter(q=>q!==i2));cd.innerHTML=`<g class="in">${card(66,w,C[i1],'What it says')}${card(208,w2,C[i2],'What colour it is')}</g>`;open=true;c.ans={ok:()=>bt[truth?1:0],no:()=>bt[truth?0:1]}};
  const answer=a=>{if(!open)return;open=false;c.ans={};a===truth?c.good(180,350):c.bad(180,350);c.after(120,deal)};
  c.keys({arrowleft:()=>answer(false),arrowright:()=>answer(true)});deal()}});

G.push({id:'swap',name:'Switchover',skill:'agility',secs:45,spark:true,target:8500,blurb:'The rule changes with where the card lands',
 how:['Card on top: is the number even?','Card below: is the letter a vowel?','Answer yes or no, and watch for the switch.'],
 run(c){c.base=55;let truth=false,open=false;c.draw(`<rect x="16" y="20" width="328" height="160" rx="24" fill="#ffe6a8"/><rect x="16" y="192" width="328" height="160" rx="24" fill="#ffe6a8"/><g id="q1">${T(180,48,'Is the number even?',18,INK,600)}</g><g id="q2">${T(180,220,'Is the letter a vowel?',18,INK,600)}</g><g id="cd"></g>`);const cd=c.el.querySelector('#cd'),q1=c.el.querySelector('#q1'),q2=c.el.querySelector('#q2');
  const bt=c.choices([{t:'No',v:0},{t:'Yes',v:1}],a=>answer(!!a));let up=true;
  const deal=()=>{up=Math.random()<.5;const n=1+R(9),v=Math.random()<.5,l=v?pick([...'AEIOU']):pick([...'BDFGKMPRST']);truth=up?n%2===0:v;const y=up?66:238;cd.innerHTML=`<g class="in"><rect x="92" y="${y+5}" width="176" height="92" rx="22" fill="${c.k.d}"/><rect x="92" y="${y}" width="176" height="92" rx="22" fill="#fff"/>${T(142,y+65,n,50,INK)}${T(218,y+65,l,50,INK)}</g>`;if(c.right>7){q1.style.opacity=q2.style.opacity=0}open=true;c.ans={ok:()=>bt[truth?1:0],no:()=>bt[truth?0:1]}};
  const answer=a=>{if(!open)return;open=false;c.ans={};a===truth?c.good(180,186):c.bad(180,186);c.after(120,deal)};
  c.keys({arrowleft:()=>answer(false),arrowright:()=>answer(true)});deal()}});

// ---- language
let dict=null;const words=()=>{if(dict)return dict;if(!window.WORDS)return null;dict=new Set();let p='';for(const m of WORDS.matchAll(/(\d)([a-z]*)/g)){p=p.slice(0,+m[1])+m[2];dict.add(p)}return dict};
const need=(c,go)=>{if(words())return go();ttl(c,'Opening the dictionary');const off=c.frame(()=>{if(words()){off();go()}})};
const VAL={a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:9},BAG='aaaaaaaabbccddddeeeeeeeeeeefffgghhhiiiiiiijkllllmmnnnnnnooooooopprrrrrrssssssttttttuuuvwwxyyz';
const wordBar=(c,y)=>{c.add(`<rect x="16" y="${y}" width="328" height="50" rx="16" fill="${c.k.d}"/><text id="wd" x="180" y="${y+35}" text-anchor="middle" font-size="28" font-weight="700" fill="#fff"></text>`)};
G.push({id:'crate',name:'Letter Crate',skill:'language',secs:90,target:3500,blurb:'Build words before the crate runs dry',
 how:['Tap or type letters to build a word of three or more.','Long words and rare letters score far more.','Used tiles are swapped for new ones.'],
 run(c){c.base=50;c.auto=0;let l=[],sel=[];c.draw('');wordBar(c,16);const tl=c.add(''),wd=c.el.querySelector('#wd'),es=[],pos=i=>[28+(i%4)*77,78+Math.floor(i/4)*70];
  const draw1=()=>{const vw=l.filter(q=>q&&'aeiou'.includes(q)).length;const rare=l.filter(q=>VAL[q]>3).length;for(let t=0;t<9;t++){const n=vw<5?pick([...'aaeeeioou']):vw>8?pick([...'bcdfghklmnprstw']):pick([...BAG]);if(VAL[n]<4||(rare<3&&!l.includes(n)))return n}return pick([...'rstnl'])};
  const paint=(i,fresh)=>{const[x,y]=pos(i);es[i].innerHTML=`<g class="${fresh?'in':''}">${tileT(x,y,72,60,l[i].toUpperCase(),sel.includes(i)?'#ffe27a':'#fff',c.k.d,30,INK,`<text x="${x+63}" y="${y+18}" text-anchor="end" font-size="13" font-weight="600" fill="#5a4a7d">${VAL[l[i]]}</text>`)}</g>`;es[i].setAttribute('aria-label',l[i])};
  const show=()=>{const w=sel.map(i=>l[i]).join('');wd.textContent=w.toUpperCase();const ok=w.length>2&&dict?.has(w);wd.setAttribute('fill',ok?'#ffe27a':'#fff')};
  const tog=i=>{const p=sel.indexOf(i);p<0?sel.push(i):sel.splice(p,1);paint(i);show();Engine.Snd.tone(420+sel.length*40,.05,'triangle',.07)};
  const clear=()=>{const u=sel;sel=[];u.forEach(i=>paint(i));show()};
  const send=()=>{const w=sel.map(i=>l[i]).join('');if(!w)return;if(w.length>2&&dict.has(w)){const v=sel.reduce((a,i)=>a+VAL[l[i]],0);c.good(180,80,Math.max(.6,w.length*v/14));const u=sel;sel=[];u.forEach(i=>l[i]='');u.forEach(i=>{l[i]=draw1();paint(i,true)});show()}else{c.bad(180,80,w.length<3?'Too short':'Not a word');clear()}};
  need(c,()=>{c.el.querySelector('.ttl')?.remove();for(let i=0;i<16;i++)l[i]='';for(let i=0;i<16;i++){l[i]=draw1();es[i]=c.add('',tl);c.tap(es[i],()=>tog(i),l[i]);paint(i,true)}
   c.choices([{t:'Clear',v:0},{t:'Swap all',v:2},{t:'Enter',v:1}],a=>a===1?send():a===2?swap():clear(),370,52);
   c.keys({enter:send,backspace:()=>{if(sel.length)tog(sel[sel.length-1])},letter:k=>{const i=l.findIndex((q,j)=>q===k&&!sel.includes(j));if(i>=0)tog(i)}});c.ans={letters:()=>[...l],type:w=>{clear();for(const k of w){const i=l.findIndex((q,j)=>q===k&&!sel.includes(j));if(i>=0)tog(i)}send()}}});
  const swap=()=>{sel=[];c.run=0;c.mult=1;for(let i=0;i<16;i++)l[i]='';for(let i=0;i<16;i++){l[i]=draw1();paint(i,true)}show();c.pop(180,80,'New letters','no')}}});

const SEEDS='planet garden trader listen master stream string spring friend father mother market basket castle candle flower singer winter search reason season person nature island action orange silver golden doctor driver finger hunter leader letter parent pencil throne travel turnip shadow planes simple stable toward tailor sector retail rental remain potter plates points pirate petals orders mental lasted hostel heater grapes frames darken create corner carpet bridge bather artist answer'.split(' ');
G.push({id:'seven',name:'Letter Rounds',skill:'language',secs:90,target:4500,blurb:'Six letters, thirty seconds, three times over',
 how:['Make words of three or more letters from the six you get.','Tap the letters or type, then press Enter.','You get a new set every thirty seconds, three in all.'],
 run(c){c.base=60;c.auto=0;let sel=[],found=new Set(),l=shuffle([...pick(SEEDS)]);c.draw('');wordBar(c,16);const ls=c.add(''),rn=c.add(''),tl=c.add(''),wd=c.el.querySelector('#wd'),es=[],pos=i=>[180+Math.cos((i-2)*Math.PI/3)*92,234+Math.sin((i-2)*Math.PI/3)*92];let rd=1;
  const paint=i=>{const[x,y]=pos(i),on=sel.includes(i);es[i].innerHTML=`<circle cx="${x}" cy="${y+5}" r="39" fill="${c.k.d}"/><g class="cap"><circle cx="${x}" cy="${y}" r="39" fill="${on?'#ffe27a':'#fff'}"/>${T(x,y+12,l[i].toUpperCase(),34,INK)}</g>`;es[i].setAttribute('aria-label',l[i])};
  const show=()=>wd.textContent=sel.map(i=>l[i]).join('').toUpperCase(),tog=i=>{const p=sel.indexOf(i);p<0?sel.push(i):sel.splice(p,1);paint(i);show();Engine.Snd.tone(420+sel.length*40,.05,'triangle',.07)},clear=()=>{const u=sel;sel=[];u.forEach(paint);show()};
  const list=()=>{const a=[...found].slice(-5).reverse();rn.innerHTML=T(180,230,'Round',17,c.k.l,600)+T(180,258,rd+' of 3',22);ls.innerHTML=T(180,92,a.length?a.join('  '):'Your words show up here',15,c.k.l,600)};
  const send=()=>{const w=sel.map(i=>l[i]).join('');if(!w)return;if(w.length<3)c.bad(180,100,'Too short');else if(found.has(w))c.bad(180,100,'Already used');else if(!dict.has(w))c.bad(180,100,'Not a word');else{found.add(w);c.good(180,100,[0,0,0,.8,1.300,2.100,3.600][w.length]);list()}clear()};
  const fresh=()=>{let w;do w=pick(SEEDS);while([...w].sort().join('')===[...l].sort().join(''));sel=[];found.clear();l=shuffle([...w]);rd++;l.forEach((_,i)=>paint(i));show();list();c.pop(180,100,'New letters','ok')};for(const t of[30000,60000])c.after(t,fresh);
  const mix=()=>{const w=sel;sel=[];l=shuffle(l);l.forEach((_,i)=>paint(i));show()};
  need(c,()=>{c.el.querySelector('.ttl')?.remove();list();l.forEach((q,i)=>{es[i]=c.add('',tl);c.tap(es[i],()=>tog(i),q);paint(i)});c.choices([{t:'Clear',v:0},{t:'Shuffle',v:2},{t:'Enter',v:1}],a=>a===1?send():a===2?mix():clear(),372,52);
   c.keys({enter:send,' ':mix,backspace:()=>{if(sel.length)tog(sel[sel.length-1])},letter:k=>{const i=l.findIndex((q,j)=>q===k&&!sel.includes(j));if(i>=0)tog(i)}});c.ans={letters:()=>[...l],type:w=>{clear();for(const k of w){const i=l.findIndex((q,j)=>q===k&&!sel.includes(j));if(i>=0)tog(i)}send()}}})}});

// word, twin. Easy ones first, harder ones from the middle on. No two lines share a meaning.
const TW='big large|small tiny|fast quick|begin start|end finish|happy glad|sad unhappy|angry cross|smart clever|scared afraid|shut close|sick ill|gift present|rock stone|shout yell|jump leap|road street|simple easy|loud noisy|quiet silent|rich wealthy|odd strange|wet damp|choose pick|repair fix|build construct|help assist|speak talk|under below|right correct|wrong mistaken|buy purchase|forest woods|kid child|trip journey|tired weary|brave bold|calm peaceful|empty vacant|reply answer|funny amusing|lucky fortunate|famous renowned|enemy foe|hide conceal|show reveal|enough sufficient|copy imitate|old ancient|new novel|wide broad|hurry hasten|thin slender|rude impolite|goal objective|strong robust|weak feeble|boring tedious|careful cautious|eager keen|brief concise|honest candid|stubborn obstinate|generous lavish|clumsy awkward|scatter disperse|shy timid|rare scarce|soothe pacify|puzzle perplex|huge colossal|praise commend|forbid prohibit|gather assemble|hinder impede|expand enlarge|shrink dwindle|vague unclear|vivid striking|lengthen prolong|careless negligent|friendly amiable|proud haughty|greedy avaricious|talkative loquacious|wise sagacious|hardworking diligent|flexible supple|secret covert|harmful detrimental|temporary transient|trustworthy reliable|sharp acute|tasty delicious'.split('|').map(x=>x.split(' '));
const NEAR=[['big','huge'],['smart','wise'],['quiet','calm'],['small','thin'],['begin','new'],['angry','cross'],['strong','brave'],['rude','cross'],['odd','rare'],['hide','secret'],['right','honest'],['big','wide'],['big','expand'],['small','shrink'],['big','lengthen'],['expand','lengthen'],['careful','shy'],['scared','shy'],['smart','sharp'],['help','repair'],['rich','lucky'],['vivid','odd'],['brief','temporary'],['brief','small'],['thin','small'],['huge','large'],['weak','sick'],['weak','thin'],['weak','tired'],['sharp','eager'],['honest','trustworthy'],['clumsy','odd'],['careless','clumsy'],['proud','rude'],['shy','quiet'],['calm','quiet'],['hurry','fast'],['bold','strong'],['generous','rich'],['wrong','harmful'],['build','gather'],['vivid','sharp'],['fast','brief'],['loud','talkative'],['speak','reply'],['happy','lucky'],['happy','friendly'],['old','wise'],['praise','help'],['sad','tired'],['weak','flexible'],['flexible','thin']];
G.push({id:'twins',name:'Word Twins',skill:'language',secs:45,spark:true,target:6000,blurb:'Find the word that means the same',
 how:['Read the word at the top.','Tap the one below that means nearly the same.','Rarer words arrive as you go.'],
 run(c){c.base=70;c.auto=3;let last=[];const near=(a,b)=>NEAR.some(p=>p.includes(a)&&p.includes(b));
  const deal=()=>{const lo=Math.min(TW.length-40,c.lv*5),pool=TW.slice(lo,lo+40).filter(p=>!last.includes(p[0])),t=pick(pool);last=[t[0],...last].slice(0,24);const fl=Math.random()<.35?1:0,q=t[fl],a=t[1-fl],oth=shuffle(TW.slice(lo,lo+46).filter(p=>p!==t&&!near(p[0],t[0]))).slice(0,3).map(p=>p[R(2)]),op=shuffle([a,...oth]);
   c.draw(`<g class="in"><rect x="28" y="60" width="304" height="100" rx="26" fill="${c.k.d}"/>${T(180,122,q,q.length>10?33:42,'#ffe27a')}</g>${T(180,38,'Which one means the same?',19,'#fff',600)}`);let open=true;
   const es=op.map((w,i)=>{const e=c.add(tileT(28,184+i*62,304,50,w,'#fff',c.k.d,24));c.tap(e,()=>hit(i),w);return e}),hit=i=>{if(!open)return;open=false;c.ans={};const ok=op[i]===a;es[op.indexOf(a)].querySelector('.face').setAttribute('fill','#ffe27a');ok?c.good(180,172):c.bad(180,172);c.after(ok?170:750,deal)};
   c.keys({1:()=>hit(0),2:()=>hit(1),3:()=>hit(2),4:()=>hit(3)});c.ans={ok:()=>es[op.indexOf(a)],no:()=>es[(op.indexOf(a)+1)%4]}};deal()}});

Engine.lang={words,need,VAL,BAG,TW,NEAR};

// ---- emotion
const POS='happy joy kind calm bright brave smile proud lovely warm cheerful hopeful thankful friendly peaceful excited relaxed delight sunny gentle caring laugh playful welcome content merry trust praise cosy lively'.split(' '),NEG='gloomy angry sour bitter gloom upset lonely worried jealous cruel nasty bored dull frown grumpy moody fear rude annoyed dreary guilty tense anxious spiteful hostile sulky dread awful mean dismal'.split(' ');
Engine.feel={POS,NEG};
G.push({id:'river',name:'River Hop',skill:'emotion',secs:60,target:8000,blurb:'Hop the otter across on happy words only',
 how:['Tap anywhere to hop the otter to the next raft.','Land on rafts with a happy word.','Unhappy words sink, and gaps are wet.'],
 run(c){c.base=70;c.auto=4;const LH=66,BY=340;let ln=[],cam=0,cur=0,ox=180,ride=null,wait=0;
  c.draw(`<rect x="-400" y="-400" width="1160" height="1240" fill="#3bb4d8"/><g id="ln"></g><g id="ot"><g class="hopper">${otter}</g></g><rect x="-400" y="-400" width="1160" height="406" fill="${c.k.k}" opacity="0"/>`);const lg=c.el.querySelector('#ln'),ot=c.el.querySelector('#ot'),hp=ot.firstChild;
  const mk=i=>{const bank=i%6===0,o={i,bank,rafts:[],dir:i%2?1:-1,spd:24+Math.min(60,c.lv*5+R(12)),len:0,e:null};
   if(bank)o.e=c.add(BANK,lg);else{let x=0;const p=shuffle(POS),n=shuffle(NEG),kinds=shuffle([1,1,1,0,0]);kinds.forEach((g,j)=>{const w=(g?p:n)[j],wd=Math.max(84,32+w.length*10.5);o.rafts.push({x,w:wd,t:w,g});x+=wd+26+R(16)});o.len=x;o.off=R(x);
    o.e=c.add(`<rect x="-400" y="-32" width="1160" height="64" fill="${i%2?'#35a9cd':'#3bb4d8'}"/><path d="M-20 -14q12 -7 24 0t24 0M250 18q12 -7 24 0t24 0" stroke="#fff" opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>`+o.rafts.map(r=>`<g class="raft"><rect x="0" y="-16" width="${r.w}" height="40" rx="14" fill="#6b4327"/><rect x="0" y="-21" width="${r.w}" height="39" rx="14" fill="#e6b377"/><path d="M12 -12H${r.w-12}M12 10H${r.w-12}" stroke="#c98f50" stroke-width="2.500" stroke-linecap="round"/>${T(r.w/2,5,r.t,18,INK)}</g>`).join(''),lg);o.re=[...o.e.querySelectorAll('.raft')]}
   ln.push(o);return o};
  const BANK='<rect x="-400" y="-34" width="1160" height="68" fill="#7ac36a"/><path d="M-400 34H760" stroke="#4d9a45" stroke-width="6"/><path d="M40 6l4 -12l4 12M300 14l4 -12l4 12M92 -12l4 -12l4 12M250 -6l4 -12l4 12" stroke="#4d9a45" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="130" cy="14" r="4" fill="#fff"/><circle cx="226" cy="-16" r="4" fill="#ffe27a"/>';
  for(let i=0;i<8;i++)mk(i);const lane=i=>ln.find(o=>o.i===i),span=o=>Math.max(o.len,480),rx=(o,r)=>{const q=span(o);let x=(r.x+o.off)%q;if(x<0)x+=q;return x>q-120?x-q:x};
  const find=(o,x)=>o.rafts.find(r=>{const a=rx(o,r);return x>a-7&&x<a+r.w+7});
  const ashore=(t,x)=>{c.bad(x,BY-60,t);wait=c.now()+650;hp.classList.add('sink');c.after(600,()=>{hp.classList.remove('sink');const o=lane(cur);o.bank=true;o.rafts=[];o.e.innerHTML=BANK;ride=null;ox=180})};
  const hop=()=>{if(c.now()<wait)return;const o=lane(cur+1),x=ox;cur++;while(ln[ln.length-1].i<cur+7)mk(ln[ln.length-1].i+1);while(ln[0].i<cur-3)ln.shift().e.remove();
   hp.classList.remove('hop');void hp.getBoundingClientRect?.();hp.classList.add('hop');if(o.bank){ride=null;Engine.Snd.tone(330,.08,'triangle',.1);wait=c.now()+90;return}
   const r=find(o,x);if(!r){ride=null;ashore('Splash',x)}else if(!r.g){ride=null;o.re[o.rafts.indexOf(r)].classList.add('drown');ashore('It sank',x)}else{ride=[o,r,x-rx(o,r)];c.good(x,BY-60);wait=c.now()+90}};
  c.frame(dt=>{for(const o of ln){if(!o.bank){o.off+=o.dir*o.spd*dt/1000;o.rafts.forEach((r,j)=>o.re[j].setAttribute('transform',`translate(${rx(o,r).toFixed(1)} 0)`))}}
   cam+=(cur-cam)*Math.min(1,dt/90);if(ride){ox=rx(ride[0],ride[1])+ride[2];if(ox<-6||ox>366){ride=null;ox=Math.max(10,Math.min(350,ox));ashore('Swept away',ox)}}
   for(const o of ln)o.e.setAttribute('transform',`translate(0 ${(BY-(o.i-cam)*LH).toFixed(1)})`);ot.setAttribute('transform',`translate(${ox.toFixed(1)} ${(BY-(cur-cam)*LH-12).toFixed(1)}) scale(1.15)`)});
  c.drag((e,t)=>{if(t==='pointerdown'){e.preventDefault();hop()}});c.keys({' ':hop,arrowup:hop,enter:hop});c.ans={peek:()=>{const o=lane(cur+1);if(c.now()<wait)return'wait';if(o.bank)return'ok';const r=find(o,ox);return r?r.g?'ok':'no':'gap'},hop}}});

G.push({id:'smile',name:'Find the Smile',skill:'emotion',secs:45,spark:true,target:9500,blurb:'Pick the one happy face out of the crowd',
 how:['One face in the crowd is smiling.','Tap it as fast as you can.','The crowd grows while you are doing well.'],
 run(c){c.base=55;const sk=['#ffd05c','#ffb38a','#c98b5e','#9ed8c8'];const deal=()=>{const L=c.lv,nx=Math.min(6,2+Math.floor((L+1)/2)),ny=Math.min(6,2+Math.floor(L/2)),n=nx*ny,s=Math.min(340/nx,376/ny),x0=180-nx*s/2,y0=52+(376-ny*s)/2,k=R(n);
   c.draw(T(180,36,'Tap the smile',20,'#fff',600)+[...Array(n).keys()].map(i=>{const x=x0+(i%nx+.5)*s,y=y0+(Math.floor(i/nx)+.5)*s;return `<g class="f" data-x="${x}" data-y="${y}"><rect x="${x-s/2+1}" y="${y-s/2+1}" width="${s-2}" height="${s-2}" fill="transparent"/>${at(x,y,`<g class="in">${face(i===k?'smile':pick(['sad','cross','flat','wow'].slice(0,2+Math.min(2,L))),pick(sk))}</g>`,Math.min(2.300,s/46))}</g>`}).join(''));
   const es=[...c.el.querySelectorAll('.f')];let open=true;c.ans={ok:()=>es[k],no:()=>es[(k+1)%n]};es.forEach((e,i)=>c.tap(e,()=>{if(!open)return;const x=+e.dataset.x,y=+e.dataset.y;if(i===k){open=false;c.ans={};c.good(x,y);c.after(120,deal)}else c.bad(x,y)},'Face '+(i+1)))};deal()}});

// ---- coordination
G.push({id:'firefly',name:'Firefly',skill:'coordination',secs:45,target:12000,blurb:'Steer through falling embers and gather dew',
 how:['Drag anywhere to steer the firefly.','Gather the blue drops of dew.','Keep clear of the embers.'],
 run(c){c.base=70;c.auto=3;let x=180,y=320,safe=0,sp=0,held=null,k={};const em=[],dw=[];
  c.draw(`<circle cx="278" cy="96" r="150" fill="#fff" opacity=".05"/><circle cx="278" cy="96" r="96" fill="#fff" opacity=".06"/><circle cx="278" cy="96" r="46" fill="#fff3c4" opacity=".9"/><circle cx="264" cy="84" r="8" fill="#e8d79a"/><circle cx="290" cy="108" r="6" fill="#e8d79a"/><path d="M-400 440V330Q-20 300 60 326T200 312T330 330T760 300V440Z" fill="#1d6f3f"/><path d="M-400 440V372Q20 336 70 372T170 366T270 374T760 350V840H-400Z" fill="${c.k.d}"/><path d="M40 440V390M40 408q14 -2 16 -14M300 440V384M300 404q-14 -2 -16 -16" stroke="${c.k.d}" stroke-width="7" fill="none" stroke-linecap="round"/><g id="dw"></g><g id="em"></g><g id="ff"><g class="fly">${firefly}</g></g>`);const dg=c.el.querySelector('#dw'),eg=c.el.querySelector('#em'),ff=c.el.querySelector('#ff');
  const dew=()=>{if(dw.length<3){let px,py;do{px=30+R(300);py=60+R(320)}while(Math.hypot(px-x,py-y)<70);dw.push({x:px,y:py,at:c.now(),e:c.add(at(px,py,`<g class="in"><path d="M0 -15C8 -4 11 0 11 5A11 10 0 0 1 -11 5C-11 0 -8 -4 0 -15Z" fill="#8fe3ff"/><ellipse cx="-4" cy="4" rx="2.500" ry="4" fill="#fff"/></g>`),dg)})}};dew();dew();
  c.frame(dt=>{const s=dt/1000,v=230*s;if(k.l)x-=v;if(k.r)x+=v;if(k.u)y-=v;if(k.d)y+=v;x=Math.max(16,Math.min(344,x));y=Math.max(30,Math.min(420,y));ff.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
   sp-=dt;if(sp<=0){sp=Math.max(230,820-c.lv*60);const px=10+R(340);em.push({x:px,y:-24,vx:(R(2)?1:-1)*R(30+c.lv*6),vy:95+R(50)+c.lv*11,e:c.add(ember,eg)})}
   for(let i=em.length-1;i>=0;i--){const o=em[i];o.x+=o.vx*s;o.y+=o.vy*s;o.e.setAttribute('transform',`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`);if(o.y>470){o.e.remove();em.splice(i,1)}else if(c.now()>safe&&Math.hypot(o.x-x,o.y-y)<22){safe=c.now()+1200;c.bad(x,y-30,'Singed');ff.classList.add('hurt');c.after(1200,()=>ff.classList.remove('hurt'))}}
   for(let i=dw.length-1;i>=0;i--){const o=dw[i];if(Math.hypot(o.x-x,o.y-y)<28){o.e.remove();dw.splice(i,1);c.good(o.x,o.y);dew()}else if(c.now()-o.at>7000){o.e.remove();dw.splice(i,1);dew()}}});
  c.drag((e,t)=>{const p=c.pt(e);if(t==='pointerdown'){held=p;e.preventDefault()}else if(t==='pointermove'&&held){x+=(p.x-held.x)*1.150;y+=(p.y-held.y)*1.150;held=p}else if(t!=='pointermove')held=null});
  const kd=e=>{const q={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'}[e.key];if(q)k[q]=e.type==='keydown'};document.addEventListener('keydown',kd);document.addEventListener('keyup',kd);c.off=()=>{document.removeEventListener('keydown',kd);document.removeEventListener('keyup',kd)};
  c.keys({arrowleft(){},arrowright(){},arrowup(){},arrowdown(){}});c.ans={state:()=>({x,y,em,dw}),steer:(a,b)=>{x=a;y=b}}}});
}
