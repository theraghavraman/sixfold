// Memory and focus games.
{
const {G,R,pick,shuffle}=Engine,{OBJ,SHAPE,at,T,INK}=Art,OB=Object.keys(OBJ),SH=Object.keys(SHAPE);
const COL={red:'#dc4429',blue:'#2c5fe3',yellow:'#f3a30c',violet:'#7741cf',green:'#24824a'},CN=Object.keys(COL);
const tile=(x,y,s,f,lip,cl='')=>`<g class="${cl}"><rect x="${x}" y="${y+4}" width="${s}" height="${s}" rx="${s*.18}" fill="${lip}"/><rect class="face" x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.18}" fill="${f}"/></g>`;

G.push({id:'ice',name:'Thin Ice',skill:'memory',secs:0,rounds:8,target:4300,blurb:'Cross the lake on ice you can no longer see through',
 how:['Look at where the holes are before snow covers them.','Drag from the walker to the flag, one square at a time.','Step in a hole and the round is over.'],
 run(c){c.base=100;c.auto=0;
  c.rounds(8,()=>{const L=c.lv,n=Math.min(8,4+Math.floor((L+1)/2)),want=Math.min(Math.floor(n*n*.32),3+Math.floor(L*1.3)),s=328/n-5,ox=16,oy=58,xy=i=>[ox+(i%n)*(s+5),oy+Math.floor(i/n)*(s+5)],mid=i=>{const[a,b]=xy(i);return[a+s/2,b+s/2]};
   let holes,st,en,route;
   do{st=n*(n-1)+R(n);en=R(n);holes=new Set(shuffle([...Array(n*n).keys()].filter(i=>i!==st&&i!==en)).slice(0,want));
    const from=new Map([[st,-1]]),qq=[st];while(qq.length){const u=qq.shift();for(const v of nb(u,n))if(!from.has(v)&&!holes.has(v)){from.set(v,u);qq.push(v)}}
    route=null;if(from.has(en)){route=[];for(let u=en;u!==-1;u=from.get(u))route.unshift(u)}}while(!route);
   c.draw(T(180,34,'Remember the holes',20,'#fff',600)+[...Array(n*n).keys()].map(i=>{const[x,y]=xy(i);return `<g class="cell" data-i="${i}">${tile(x,y,s,holes.has(i)?'#0b4d63':'#e2f6fb',c.k.d)}</g>`}).join('')+`<path class="trail" fill="none" stroke="#fdb827" stroke-width="${s*.24}" stroke-linecap="round" stroke-linejoin="round"/>`+marker(...mid(en),s,'flag')+marker(...mid(st),s,'walk'));
   const cells=[...c.el.querySelectorAll('.cell')],title=c.el.querySelector('text'),trail=c.el.querySelector('.trail');let path=[st],open=false,over=false;c.ans={};
   const paint=(i,f)=>cells[i].querySelector('.face').setAttribute('fill',f);
   const draw=()=>trail.setAttribute('d','M'+path.map(i=>mid(i).join(' ')).join('L'));
   const step=i=>{if(!open||over)return;const l=path[path.length-1];if(i===l)return;if(path.length>1&&i===path[path.length-2]){path.pop();draw();return}if(!nb(l,n).includes(i)||path.includes(i))return;
    path.push(i);draw();const[x,y]=mid(i);
    if(holes.has(i)){over=true;c.ans={};holes.forEach(h=>paint(h,'#0b4d63'));cells[i].classList.add('crack');c.bad(x,y,'Splash');c.lv=Math.max(0,c.lv-1);c.after(1250,c.next)}
    else if(i===en){over=true;c.ans={};holes.forEach(h=>paint(h,'#0b4d63'));c.good(x,y,1+n*.12+want*.08);c.lv=Math.min(12,c.lv+1);c.after(850,c.next)}};
   c.after(900+want*150,()=>{open=true;title.textContent='Draw a safe path to the flag';holes.forEach(h=>paint(h,'#e2f6fb'));c.ans={route,holes,step:i=>step(i),cells,near:u=>nb(u,n)}});
   cells.forEach((e,i)=>c.tap(e,()=>{step(i)},'Square '+(i+1)));
   c.el.ondrag=e=>{const h=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('.cell');if(h&&e.buttons)step(+h.dataset.i)};
   c.keys({arrowleft:()=>go(-1,0),arrowright:()=>go(1,0),arrowup:()=>go(0,-1),arrowdown:()=>go(0,1)});
   const go=(dx,dy)=>{const l=path[path.length-1],x=l%n+dx,y=Math.floor(l/n)+dy;if(x>=0&&x<n&&y>=0&&y<n)step(y*n+x)};
  });
  c.svg.addEventListener('pointermove',e=>c.el.ondrag?.(e));
 }});
function nb(i,n){const x=i%n,y=Math.floor(i/n),o=[];if(x)o.push(i-1);if(x<n-1)o.push(i+1);if(y)o.push(i-n);if(y<n-1)o.push(i+n);return o}
function marker(x,y,s,t){return at(x,y,`<g pointer-events="none">${t==='flag'?'<path d="M-7 15V-15" stroke="#17292d" stroke-width="4" stroke-linecap="round"/><path d="M-6 -15L13 -8L-6 -1Z" fill="#dc4429"/>':'<circle r="13" fill="#17292d"/><circle cy="-4" r="4.500" fill="#ffd9a0"/><path d="M-7 8Q0 -3 7 8Z" fill="#fdb827"/>'}</g>`,Math.min(1.300,s/42))}

G.push({id:'glow',name:'Afterglow',skill:'memory',secs:0,rounds:10,target:3000,blurb:'Bring back the pattern of lights after they go out',
 how:['Some tiles light up for a moment.','When they go dark, tap every tile that was lit.','Clean rounds bring bigger patterns.'],
 run(c){c.base=100;c.auto=0;
  c.rounds(10,()=>{const L=c.lv,k=Math.min(16,3+L),n=k<4?3:k<7?4:k<11?5:6,s=328/n-6,oy=58,on=new Set(shuffle([...Array(n*n).keys()]).slice(0,k));
   c.draw(T(180,34,'Remember the lights',20,'#fff',600)+[...Array(n*n).keys()].map(i=>`<g class="cell">${tile(16+(i%n)*(s+6),oy+Math.floor(i/n)*(s+6),s,c.k.d,'#0002')}</g>`).join(''));
   const cells=[...c.el.querySelectorAll('.cell')],title=c.el.querySelector('text');let open=false,left=k,miss=0;c.ans={};
   const paint=(i,f)=>cells[i].querySelector('.face').setAttribute('fill',f);
   c.after(350,()=>on.forEach(i=>paint(i,'#ffe27a')));
   c.after(1350+k*70,()=>{on.forEach(i=>paint(i,c.k.d));title.textContent=`Tap the ${k} tiles that were lit`;open=true;c.ans={ok:()=>cells[[...on].find(i=>!cells[i].done)],no:()=>cells.find((e,i)=>!on.has(i)&&!e.done)}});
   cells.forEach((e,i)=>c.tap(e,()=>{if(!open||e.done)return;e.done=true;const x=16+(i%n)*(s+6)+s/2,y=oy+Math.floor(i/n)*(s+6)+s/2;
    if(on.has(i)){paint(i,'#ffe27a');e.classList.add('hop');left--;Engine.Snd.tone(440+60*(k-left),.1,'triangle',.12);
     if(!left){open=false;c.ans={};if(miss)c.pop(180,34,'All found','ok');else{c.good(x,y,1+k*.22);c.lv=Math.min(13,c.lv+1)}c.after(700,c.next)}}
    else{paint(i,'#fff6');miss++;c.bad(x,y,'Not lit');if(miss===1)c.lv=Math.max(0,c.lv-1);if(miss>2){open=false;c.ans={};on.forEach(j=>paint(j,'#ffe27a'));c.after(1100,c.next)}}},'Tile '+(i+1)));
  })}});

G.push({id:'ricochet',name:'Ricochet',skill:'memory',secs:0,rounds:8,target:2400,blurb:'Follow a beam through mirrors that have vanished',
 how:['Study the mirrors before they fade.','A beam comes in where the arrow points.','Tap the gate where it comes out.'],
 run(c){c.base=100;c.auto=0;
  c.rounds(8,()=>{const L=c.lv,n=Math.min(7,4+Math.floor(L/3)),k=Math.min(n+4,2+Math.floor(L*.8)),g=34,s=(328-2*g)/n,ox=16+g,oy=62+g;let mir,inn,tr;
   const gate=(side,i)=>side===0?[ox+(i+.5)*s,oy-17]:side===1?[ox+n*s+17,oy+(i+.5)*s]:side===2?[ox+(i+.5)*s,oy+n*s+17]:[ox-17,oy+(i+.5)*s];
   const trace=(side,i)=>{let[x,y]=side===0?[i,0]:side===1?[n-1,i]:side===2?[i,n-1]:[0,i],[dx,dy]=[[0,1],[-1,0],[0,-1],[1,0]][side],pts=[gate(side,i)],hit=0;
    for(let q=0;q<200;q++){if(x<0||y<0||x>=n||y>=n)break;const m=mir.get(y*n+x);if(m){hit++;pts.push([ox+(x+.5)*s,oy+(y+.5)*s]);[dx,dy]=m>0?[dy,dx]:[-dy,-dx]}x+=dx;y+=dy}
    const o=y<0?[0,x]:x>=n?[1,y]:y>=n?[2,x]:[3,y];pts.push(gate(...o));return{o,pts,hit}};
   for(let q=0;;q++){mir=new Map(shuffle([...Array(n*n).keys()]).slice(0,k).map(i=>[i,Math.random()<.5?1:-1]));inn=[R(4),R(n)];tr=trace(...inn);if(tr.hit>=Math.min(k,1+Math.floor(L/2.5))||q>400)break}
   const mirrors=[...mir].map(([i,m])=>{const x=ox+(i%n+.5)*s,y=oy+(Math.floor(i/n)+.5)*s,d=s*.3;return `<path d="M${x-d} ${y-d*m}L${x+d} ${y+d*m}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`}).join('');
   const[ix,iy]=gate(...inn);
   c.draw(T(180,36,'Remember the mirrors',20,'#fff',600)+`<rect x="${ox}" y="${oy}" width="${n*s}" height="${n*s}" rx="12" fill="${c.k.d}"/>`+[...Array(n*n).keys()].map(i=>`<rect x="${ox+(i%n)*s+2.500}" y="${oy+Math.floor(i/n)*s+2.500}" width="${s-5}" height="${s-5}" rx="7" fill="#ffffff14"/>`).join('')+`<g class="fade mir">${mirrors}</g>`
    +[0,1,2,3].flatMap(sd=>[...Array(n).keys()].map(i=>{const[x,y]=gate(sd,i),me=sd===inn[0]&&i===inn[1];return `<g class="gate" data-o="${sd},${i}"><circle cx="${x}" cy="${y}" r="${Math.min(15,s*.42)}" fill="${me?'#ffe27a':'#fff'}" ${me?'':'opacity=".9"'}/>${me?`<path d="M-6 -5L0 6L6 -5Z" fill="${INK}" transform="translate(${x} ${y}) rotate(${[0,90,180,270][sd]})"/>`:''}</g>`})).join(''));
   const title=c.el.querySelector('text'),mg=c.el.querySelector('.mir'),gates=[...c.el.querySelectorAll('.gate')];let open=false;c.ans={};
   c.after(1100+k*330,()=>{mg.classList.add('off');title.textContent='Where does the beam come out?';open=true;c.ans={ok:()=>gates.find(e=>e.dataset.o===tr.o.join()),no:()=>gates.find(e=>e.dataset.o!==tr.o.join()&&e.dataset.o!==inn.join())}});
   gates.forEach(e=>{if(e.dataset.o===inn.join())return;c.tap(e,()=>{if(!open)return;open=false;c.ans={};mg.classList.remove('off');const d='M'+tr.pts.map(p=>p.join(' ')).join('L');c.add(`<path class="beam" pathLength="1" d="${d}" stroke="#ffe27a" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
    const ok=e.dataset.o===tr.o.join(),[x,y]=gate(...e.dataset.o.split(',').map(Number));e.querySelector('circle').setAttribute('fill',ok?'#ffe27a':'#17292d');
    if(ok){c.good(x,y,1.2+tr.hit*.35);c.lv=Math.min(12,c.lv+1)}else{c.bad(x,y);c.lv=Math.max(0,c.lv-1)}c.after(1500,c.next)},'Gate')});
  })}});

G.push({id:'putback',name:'Put It Back',skill:'memory',secs:0,rounds:6,target:4800,blurb:'Everything had a place. Find it again',
 how:['Learn which shelf each thing sits on.','The shelves are cleared and one thing is handed back at a time.','Tap the shelf it came from.'],
 run(c){c.base=60;c.auto=0;
  c.rounds(6,()=>{const L=c.lv,k=Math.min(9,3+Math.floor(L*.8)),slots=k<5?6:9,nx=3,ny=slots/3,w=100,h=slots===6?120:92,oy=54,its=shuffle(OB).slice(0,k),where=shuffle([...Array(slots).keys()]).slice(0,k),mid=i=>[66+(i%3)*114,oy+Math.floor(i/3)*(h+8)+h/2];
   c.draw(T(180,34,'Learn where things go',20,'#fff',600)+[...Array(slots).keys()].map(i=>{const[x,y]=mid(i);return `<g class="slot"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="14" fill="#fff" class="face"/><rect x="${x-w/2}" y="${y+h/2-13}" width="${w}" height="13" rx="6" fill="${c.k.l}"/><g class="it"></g></g>`}).join('')+`<g class="hand"></g>`);
   const sl=[...c.el.querySelectorAll('.slot')],title=c.el.querySelector('text'),hand=c.el.querySelector('.hand'),put=(i,o)=>{const[x,y]=mid(i);sl[i].querySelector('.it').innerHTML=o?at(x,y-5,`<g class="in">${OBJ[o]}</g>`,1.550):''};
   its.forEach((o,j)=>put(where[j],o));let order=shuffle([...its.keys()]),pos=-1,miss=0,first=true,open=false;c.ans={};
   const deal=()=>{pos++;first=true;if(pos>=k){open=false;c.ans={};if(!miss)c.lv=Math.min(12,c.lv+1);else if(miss>1)c.lv=Math.max(0,c.lv-1);c.after(650,c.next);return}
    hand.innerHTML=`<circle cx="180" cy="399" r="40" fill="${c.k.d}"/><circle cx="180" cy="394" r="40" fill="#fff"/>`+at(180,394,`<g class="in">${OBJ[its[order[pos]]]}</g>`,1.700);open=true;const w8=where[order[pos]];c.ans={ok:()=>sl[w8],no:()=>sl.find((e,i)=>i!==w8&&!e.done)}};
   c.after(1100+k*600,()=>{its.forEach((o,j)=>put(where[j],null));title.textContent='Where did this go?';deal()});
   sl.forEach((e,i)=>c.tap(e,()=>{if(!open||e.done)return;const w8=where[order[pos]],[x,y]=mid(i);if(i===w8){e.done=true;put(i,its[order[pos]]);if(first)c.good(x,y,1+k*.09);else c.pop(x,y,'There','ok');deal()}else{miss++;if(first)c.bad(x,y,'Not here');first=false}},'Shelf '+(i+1)));
  })}});

const cards=(c,n=1)=>{const x=180,y=190;return (inner,cl='in')=>`<g class="deck">${[2,1].map(i=>`<rect x="${x-82+i*7}" y="${y-108+i*7}" width="164" height="216" rx="24" fill="${c.k.d}" opacity="${.35+.3*(2-i)}"/>`).join('')}</g><g class="${cl}"><rect x="${x-82}" y="${y-108}" width="164" height="216" rx="24" fill="#fff"/>${at(x,y,inner,2.900)}</g>`};
G.push({id:'half',name:'Half Match',skill:'memory',secs:45,spark:true,target:5600,blurb:'Is this card the same as the last, or only partly?',
 how:['Hold the last card in mind.','Say whether the new one is the same, half the same, or different.','Half means the shape or the colour matches, not both.'],
 run(c){c.base=50;const show=cards(c);let prev=null,open=false;const sh=()=>SH.slice(0,Math.min(8,4+Math.floor(c.lv/2))),co=()=>CN.slice(0,Math.min(5,3+Math.floor(c.lv/3)));
  c.draw('<g id="cd"></g>');const cd=c.el.querySelector('#cd');T0(c,'Remember this one');const bt=c.choices([{t:'Different',v:0},{t:'Half',v:1},{t:'Same',v:2}],a=>answer(a));
  let truth=0;const deal=()=>{let s,f;const t=prev?R(3):0;if(!prev){s=pick(sh());f=pick(co())}else if(t===2){[s,f]=prev}else if(t===1){if(Math.random()<.5){s=prev[0];f=pick(co().filter(q=>q!==prev[1]))}else{f=prev[1];s=pick(sh().filter(q=>q!==prev[0]))}}else{s=pick(sh().filter(q=>q!==prev[0]));f=pick(co().filter(q=>q!==prev[1]))}
   truth=t;const was=prev;prev=[s,f];cd.innerHTML=show(SHAPE[s](COL[f]));if(!was){c.after(1100,()=>{T0(c,'Same as the last card?');deal()});return}open=true;c.ans={ok:()=>bt[truth],no:()=>bt[(truth+1)%3]}};
  const answer=a=>{if(!open)return;open=false;c.ans={};a===truth?c.good(180,80):c.bad(180,80);c.after(140,deal)};
  c.keys({arrowleft:()=>answer(0),arrowdown:()=>answer(1),arrowright:()=>answer(2)});deal()}});
function T0(c,t){let e=c.el.querySelector('.ttl');if(!e){e=c.add('');e.classList.add('ttl')}e.innerHTML=T(180,44,t,20,c.k.on,600)}

G.push({id:'again',name:'Same Again',skill:'focus',secs:45,spark:true,target:10500,blurb:'Spot repeats in a fast stream of symbols',
 how:['Watch the symbols come past.','Say yes when a symbol matches the one before it.','Answer fast. Speed is where the points are.'],
 run(c){const N=1;c.base=N>1?70:50;const show=cards(c),hist=[];let open=false,truth=false;c.draw('<g id="cd"></g>');const cd=c.el.querySelector('#cd');T0(c,N>1?'Remember these two':'Remember this one');
  const bt=c.choices([{t:'No',v:0},{t:'Yes',v:1}],a=>answer(!!a)),sy=()=>SH.slice(0,Math.min(8,3+Math.floor(c.lv/2)));
  const deal=()=>{const back=hist[hist.length-N];let s;if(back&&Math.random()<.42)s=back;else{const lure=hist[hist.length-1];s=N>1&&lure!==back&&Math.random()<.3?lure:pick(sy().filter(q=>q!==back))}truth=s===back;hist.push(s);cd.innerHTML=show(SHAPE[s](c.k.k));
   if(!back){c.after(1000,()=>{if(hist.length>=N)T0(c,N>1?'Same as two cards ago?':'Same as the last one?');deal()});return}open=true;c.ans={ok:()=>bt[truth?1:0],no:()=>bt[truth?0:1]}};
  const answer=a=>{if(!open)return;open=false;c.ans={};a===truth?c.good(180,80):c.bad(180,80);c.after(120,deal)};
  c.keys({arrowleft:()=>answer(false),arrowright:()=>answer(true)});deal()}});

G.push({id:'ticker',name:'Ticker',skill:'focus',secs:60,target:7500,blurb:'Catch three digits as they stream by',
 how:['Learn the three digits at the top.','Numbers stream past from right to left.','Hit Spot it whenever your three appear together, in order.'],
 run(c){c.base=150;c.auto=2;const gap=46,y=205;let code,items=[],since=0,plan=[],hits=0;
  c.draw(`<text x="180" y="42" text-anchor="middle" font-size="20" font-weight="600" fill="#fff">Look for</text><g id="code"></g><rect x="-400" y="${y-56}" width="1160" height="112" fill="${c.k.d}"/><g id="str"></g>`);const str=c.el.querySelector('#str'),cg=c.el.querySelector('#code');
  const newCode=()=>{const d=shuffle([1,2,3,4,5,6,7,8,9]);code=d.slice(0,3);if(items.map(o=>o.d).join('').includes(code.join('')))return newCode();cg.innerHTML=code.map((d,i)=>`<g class="in"><rect x="${97+i*58}" y="60" width="50" height="62" rx="14" fill="#ffe27a"/>${T(122+i*58,104,d,36,INK)}</g>`).join('');c.say('Look for '+code.join(' '))};newCode();
  // plan the next digits: noise, near misses, then the code
  const feed=()=>{if(!plan.length){if(since>=6+R(5)){plan=code.map((d,i)=>[d,i]);since=0}else if(Math.random()<.35){const w=[...code];const t=R(3);if(t===0)[w[1],w[2]]=[w[2],w[1]];else if(t===1)w[2]=1+(w[2]+R(7))%9||9;else w[0]=1+(w[0]+R(7))%9||9;if(w.join('')===code.join(''))w.reverse();plan=w.map(d=>[d]);since+=3}else{plan=[[1+R(9)]];since++}}
   const[d,i]=plan.shift(),x=items.length?items[items.length-1].x+gap:380,e=c.add(T(0,16,d,44,'#d9fbf8'),str);items.push({d,x,e,i});
   // a code that forms by accident counts too
   const z=items.slice(-3);if(z.length===3&&z.every((o,j)=>o.d===code[j])&&!z[2].grp){z.forEach(o=>o.grp=z)}};
  c.frame(dt=>{const v=(88+c.lv*13)*dt/1000;for(const o of items)o.x-=v;while(!items.length||items[items.length-1].x<400)feed();
   while(items[0].x<-40){const o=items.shift();o.e.remove();if(o.grp&&o.grp[2]===o&&!o.got){c.bad(60,130,'Missed')}}
   for(const o of items)o.e.setAttribute('transform',`translate(${o.x.toFixed(1)} ${y})`)});
  const seen=()=>{const o=items.find(o=>o.grp&&o.grp[2]===o&&!o.got&&o.x<350);return o&&o.grp};
  const spot=()=>{const z=seen();if(z){z.forEach(o=>{o.got=true;o.e.querySelector('text').setAttribute('fill','#ffe27a')});c.good(180,130);if(++hits%4===0){c.after(300,()=>{newCode();plan=[];items.forEach(o=>{if(o.grp&&!o.got)o.grp=null})})}}else c.bad(180,130,'Not yet')};
  const[bt]=c.choices([{t:'Spot it'}],spot,346,72);c.keys({' ':spot,enter:spot,arrowdown:spot});c.ans={see:()=>!!seen(),bt}}});

G.push({id:'odd',name:'Odd One Out',skill:'focus',secs:45,spark:true,target:7000,blurb:'Everything has a twin except one',
 how:['Every shape on the board has at least one exact twin.','Except one. Find it and tap it.','Shape and colour both count.'],
 run(c){c.base=70;const deal=()=>{const L=c.lv,n=Math.min(20,5+Math.round(L*1.4)),kinds=shuffle(SH.slice(0,Math.min(8,4+L)).flatMap(s=>['#ffe27a','#fff','#ff8e76','#8fd0ff'].slice(0,Math.min(4,2+Math.floor(L/2))).map(f=>[s,f])));const list=[kinds[0]];let left=n-1,i=1;while(left>0){const m=left===3?3:left<4?left:2+(Math.random()<.3?1:0);for(let q=0;q<m;q++)list.push(kinds[i%kinds.length]);left-=m;i++;if(i%kinds.length===0)i++}
   const nx=n<7?3:n<13?4:5,ny=Math.ceil(n/nx),sx=340/nx,sy=Math.min(sx,370/ny),oy=(440-34-ny*sy)/2+36,spots=shuffle([...Array(nx*ny).keys()]).slice(0,n);
   c.draw(T(180,36,'Find the one with no twin',20,'#fff',600)+shuffle(list.map((k,j)=>[k,j])).map(([[s,f],j],q)=>{const p=spots[q],x=10+(p%nx+.5)*sx+R(sx*.16)-sx*.08,y=oy+(Math.floor(p/nx)+.5)*sy+R(sy*.14)-sy*.07;return `<g class="o" data-j="${j}" data-x="${x}" data-y="${y}"><rect x="${x-sx/2+2}" y="${y-sy/2+2}" width="${sx-4}" height="${sy-4}" fill="transparent"/>${at(x,y,`<g class="in">${SHAPE[s](f)}</g>`,Math.min(1.900,sy/52))}</g>`}).join(''));
   let open=true;const es=[...c.el.querySelectorAll('.o')];c.ans={ok:()=>es.find(e=>e.dataset.j==='0'),no:()=>es.find(e=>e.dataset.j!=='0')};
   es.forEach(e=>c.tap(e,()=>{if(!open)return;const x=+e.dataset.x,y=+e.dataset.y;if(e.dataset.j==='0'){open=false;c.ans={};c.good(x,y,1+n*.05);c.after(160,deal)}else c.bad(x,y,'Has a twin')},'Shape'))};deal()}});

G.push({id:'sort',name:'Drop Sort',skill:'focus',secs:60,spark:true,target:12000,blurb:'Send falling shapes to the right bin',
 how:['Each falling piece shares a colour or a shape with one bin.','Tap that bin before the piece lands.','More bins open as you speed up.'],
 run(c){c.base=50;const cols=['#dc4429','#2c5fe3','#f3a30c','#7741cf','#24824a','#17292d'];let bins=[],it=null,nb=0,busy=false,count=0;
  c.draw(`<rect x="146" y="-20" width="68" height="250" rx="20" fill="${c.k.d}"/><g id="bins"></g><g id="it"></g>`);const bg=c.el.querySelector('#bins'),ig=c.el.querySelector('#it');
  const setBins=()=>{nb=c.lv<3?2:c.lv<7?3:4;const s=shuffle(SH),f=shuffle(cols),w=(336-(nb-1)*8)/nb;bins=[...Array(nb).keys()].map(i=>({s:s[i],f:f[i],x:12+i*(w+8)+w/2,w}));
   bg.innerHTML=bins.map(o=>`<g class="bin in"><path d="M${o.x-o.w/2} 312H${o.x+o.w/2}L${o.x+o.w/2-9} 430H${o.x-o.w/2+9}Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M${o.x-o.w/2-2} 310H${o.x+o.w/2+2}V326H${o.x-o.w/2-2}Z" fill="${c.k.l}"/>${at(o.x,378,SHAPE[o.s](o.f),nb>3?1.150:1.500)}</g>`).join('');
   bins.forEach((o,i)=>{o.e=bg.children[i];c.tap(o.e,()=>choose(i),'Bin '+(i+1))})};
  const drop=()=>{if(count&&count%9===0){setBins()}else if(!bins.length)setBins();count++;const t=R(nb),b=bins[t],by=Math.random()<.5,s=by?b.s:pick(SH.filter(q=>!bins.some(o=>o.s===q))),f=by?pick(cols.filter(q=>!bins.some(o=>o.f===q))):b.f;it={t,y:-20};ig.innerHTML=`<g class="mv">${SHAPE[s](f==='#17292d'?'#17292d':f)}</g>`;ig.firstChild.insertAdjacentHTML('afterbegin','<circle r="26" fill="#fff"/>');busy=false;c.ans={ok:()=>bins[t].e,no:()=>bins[(t+1)%nb].e}};
  const place=(x,y)=>ig.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  const choose=i=>{if(busy||!it||i>=nb)return;busy=true;c.ans={};const b=bins[i],y0=it.y,x0=180,t0=c.now();i===it.t?c.good(b.x,290):c.bad(b.x,290,'Wrong bin');const off=c.frame(()=>{const p=Math.min(1,(c.now()-t0)/130);place(x0+(b.x-x0)*p,y0+(330-y0)*p*p);if(p===1){off();drop()}})};
  c.frame(dt=>{if(busy||!it)return;it.y+=(105+c.lv*15)*dt/1000;place(180,it.y);if(it.y>285){busy=true;c.ans={};c.bad(180,270,'Too slow');c.after(150,drop)}});
  c.keys({arrowleft:()=>choose(0),arrowright:()=>choose(nb-1),arrowdown:()=>nb===3&&choose(1),1:()=>choose(0),2:()=>choose(1),3:()=>choose(2),4:()=>choose(3)});drop()}});
}
