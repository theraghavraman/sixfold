// Every picture in the app is drawn here: skill colours, small objects, faces, the bloom and one scene per game.
{
// key, name, field, deep, light tint, text on the field, petal colour, what it covers
const SK={
 memory:{n:'Memory',k:'#d63f25',d:'#a32c16',l:'#ffb7a6',on:'#fff',p:'#ff7257',about:'Hold things in mind and bring them back'},
 focus:{n:'Focus',k:'#0b7f83',d:'#07585c',l:'#9ee9e4',on:'#fff',p:'#35cfc6',about:'Notice what matters and ignore the rest'},
 problem:{n:'Problem solving',k:'#2c5fe3',d:'#1b3fa6',l:'#b5caff',on:'#fff',p:'#6b97ff',about:'Work out the next move'},
 agility:{n:'Mental agility',k:'#fdb827',d:'#cf8a00',l:'#ffe6a8',on:'#17292d',p:'#ffc940',about:'Switch rules without slowing down'},
 language:{n:'Language',k:'#7741cf',d:'#4f2699',l:'#d9c3ff',on:'#fff',p:'#b18aff',about:'Find words fast and use them well'},
 emotion:{n:'Emotion',k:'#cf2f76',d:'#971a52',l:'#ffbcd8',on:'#fff',p:'#ff7ab3',about:'Turn your attention to the good'},
 coordination:{n:'Coordination',k:'#24824a',d:'#145a31',l:'#aee8c3',on:'#fff',p:'#63d590',about:'Steer with a steady hand'}
};
const SIX=['memory','focus','problem','agility','language','emotion'];
const INK='#17292d';

// 40 by 40 objects, drawn around 0,0
const OBJ={
 key:'<circle cx="-8" cy="0" r="9" fill="none" stroke="#e79a00" stroke-width="6"/><path d="M1 0H18M11 0V8M17 0V6" stroke="#e79a00" stroke-width="5" stroke-linecap="round" fill="none"/>',
 cup:'<path d="M9 -7h5a6 6 0 0 1 0 12h-5" fill="none" stroke="#1b3fa6" stroke-width="4"/><path d="M-14 -11H10V5A9 9 0 0 1 1 14H-5A9 9 0 0 1 -14 5Z" fill="#2c5fe3"/><path d="M-14 -11H10V-6H-14Z" fill="#8fb0ff"/>',
 leaf:'<path d="M-14 14C-18 -8 0 -18 17 -16C18 4 8 18 -14 14Z" fill="#2f9e5b"/><path d="M-14 14C-4 4 4 -4 11 -10" stroke="#145a31" stroke-width="3" fill="none" stroke-linecap="round"/>',
 star:'<path d="M0 -17L5 -6L17 -5L8 4L11 16L0 9.500L-11 16L-8 4L-17 -5L-5 -6Z" fill="#ffc021" stroke="#ffc021" stroke-width="3" stroke-linejoin="round"/>',
 moon:'<path d="M6 -16A17 17 0 1 0 16 8A14 14 0 0 1 6 -16Z" fill="#7741cf"/>',
 bell:'<path d="M-15 9C-9 4 -12 -14 0 -14C12 -14 9 4 15 9Z" fill="#fdb827" stroke="#fdb827" stroke-width="3" stroke-linejoin="round"/><circle cy="13" r="4" fill="#a86c00"/><circle cy="-16" r="3" fill="#a86c00"/>',
 fish:'<path d="M8 0L18 -9V9Z" fill="#b5331d"/><ellipse cx="-3" rx="15" ry="10" fill="#ff7257"/><circle cx="-10" cy="-2" r="2.200" fill="#17292d"/><path d="M-3 -5Q2 0 -3 5" stroke="#b5331d" stroke-width="2.500" fill="none"/>',
 brolly:'<path d="M0 -2V12a4 4 0 0 1 -8 0" stroke="#17292d" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M-18 0A18 17 0 0 1 18 0Q12 -5 6 0Q0 -5 -6 0Q-12 -5 -18 0Z" fill="#cf2f76"/>',
 apple:'<path d="M0 -7C-7 -13 -17 -7 -15 3C-13 13 -6 18 0 14C6 18 13 13 15 3C17 -7 7 -13 0 -7Z" fill="#dc4429"/><path d="M0 -7Q0 -14 5 -17" stroke="#6b3a1c" stroke-width="3" fill="none" stroke-linecap="round"/>',
 boat:'<path d="M-1 -17V4M-1 -17L13 3H-1Z" stroke="#17292d" stroke-width="2.500" fill="#fff" stroke-linejoin="round"/><path d="M-17 6H17L11 15H-11Z" fill="#0b7f83"/>',
 balloon:'<path d="M0 10Q4 14 0 19" stroke="#17292d" stroke-width="2" fill="none"/><ellipse cy="-4" rx="12" ry="14" fill="#7741cf"/><path d="M-3 12L3 12L0 8Z" fill="#4f2699"/><ellipse cx="-5" cy="-9" rx="2.500" ry="4" fill="#d9c3ff"/>',
 mushroom:'<path d="M-6 2H6L8 15H-8Z" fill="#f3dcc0"/><path d="M-17 3C-17 -20 17 -20 17 3Z" fill="#dc4429"/><circle cx="-7" cy="-6" r="3" fill="#fff"/><circle cx="4" cy="-9" r="3.500" fill="#fff"/><circle cx="10" cy="-2" r="2.500" fill="#fff"/>',
 cactus:'<path d="M0 14V-13M0 4H-10V-5M0 1H10V-9" stroke="#2f9e5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-9 11H9L7 19H-7Z" fill="#c2622d"/>',
 book:'<path d="M-15 -14H12V14H-15Z" fill="#2c5fe3"/><path d="M-15 9H12V14H-15Z" fill="#fff"/><path d="M-15 -14H-9V9H-15Z" fill="#1b3fa6"/><path d="M-3 -7H7" stroke="#fff" stroke-width="3"/>',
 house:'<path d="M-12 -2H12V15H-12Z" fill="#ffd9a0"/><path d="M-17 0L0 -16L17 0Z" fill="#b5331d" stroke="#b5331d" stroke-width="2" stroke-linejoin="round"/><path d="M-3.500 5H4V15H-3.500Z" fill="#6b3a1c"/>',
 carrot:'<path d="M0 17L-9 -5Q0 -11 9 -5Z" fill="#ff8a1f" stroke="#ff8a1f" stroke-width="3" stroke-linejoin="round"/><path d="M0 -8V-18M-1 -8L-7 -16M1 -8L7 -16" stroke="#2f9e5b" stroke-width="3.500" stroke-linecap="round"/>'
};
// eight plain shapes in a 40 by 40 box, filled by the caller
const SHAPE={
 circle:f=>`<circle r="17" fill="${f}"/>`,
 square:f=>`<rect x="-15.500" y="-15.500" width="31" height="31" rx="5" fill="${f}"/>`,
 triangle:f=>`<path d="M0 -15L16 13H-16Z" fill="${f}" stroke="${f}" stroke-width="4" stroke-linejoin="round"/>`,
 diamond:f=>`<path d="M0 -17L15 0L0 17L-15 0Z" fill="${f}" stroke="${f}" stroke-width="4" stroke-linejoin="round"/>`,
 cross:f=>`<path d="M-6 -17H6V-6H17V6H6V17H-6V6H-17V-6H-6Z" fill="${f}" stroke="${f}" stroke-width="2" stroke-linejoin="round"/>`,
 moon:f=>`<path d="M5 -17A17 17 0 1 0 17 6A14 14 0 0 1 5 -17Z" fill="${f}"/>`,
 drop:f=>`<path d="M0 -18C9 -5 14 0 14 6A14 12 0 0 1 -14 6C-14 0 -9 -5 0 -18Z" fill="${f}"/>`,
 star:f=>`<path d="M0 -17L5 -6L17 -5L8 4L11 16L0 9.500L-11 16L-8 4L-17 -5L-5 -6Z" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`
};
const at=(x,y,b,s=1,r=0)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''}${s!==1?` scale(${s})`:''}">${b}</g>`;
const obj=(id,x,y,s=1)=>at(x,y,OBJ[id],s);
const shape=(id,f,x,y,s=1,r=0)=>at(x,y,SHAPE[id](f),s,r);

// a round face, 40 across. mood: smile, flat, sad, cross, wow
const face=(mood,skin='#ffd05c')=>{
 const m={smile:'<path d="M-9 4Q0 14 9 4Z" fill="#7a2411"/><path d="M-6 5H6L5 7H-5Z" fill="#fff"/>',flat:'<path d="M-7 8H7" stroke="#17292d" stroke-width="2.600" stroke-linecap="round"/>',
  sad:'<path d="M-8 11Q0 3 8 11" stroke="#17292d" stroke-width="2.600" fill="none" stroke-linecap="round"/>',cross:'<path d="M-7 10Q0 5 7 10" stroke="#17292d" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M-12 -9L-4 -6M12 -9L4 -6" stroke="#17292d" stroke-width="2.600" stroke-linecap="round"/>',
  wow:'<ellipse cy="9" rx="4" ry="5" fill="#7a2411"/>'}[mood];
 return `<circle r="19" fill="${skin}"/><path d="M19 0A19 19 0 0 1 -13 13.800A21 21 0 0 0 19 0Z" fill="#000" opacity=".12"/><circle cx="-7" cy="-3" r="2.600" fill="${INK}"/><circle cx="7" cy="-3" r="2.600" fill="${INK}"/>${m}`};

// the otter that hops across the river, seen from above and in front, 44 tall
const otter='<ellipse cy="19" rx="15" ry="5" fill="#000" opacity=".18"/><path d="M9 12Q22 16 20 4" stroke="#6b4327" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-12 18C-16 0 -10 -4 0 -4C10 -4 16 0 12 18Z" fill="#8a5a36"/><path d="M-6 18C-8 6 -5 2 0 2C5 2 8 6 6 18Z" fill="#e9c9a0"/><circle cx="-10" cy="-18" r="4" fill="#6b4327"/><circle cx="10" cy="-18" r="4" fill="#6b4327"/><ellipse cy="-12" rx="13" ry="11.500" fill="#8a5a36"/><ellipse cy="-7.500" rx="8" ry="6" fill="#e9c9a0"/><ellipse cy="-11" rx="3" ry="2.200" fill="#17292d"/><circle cx="-6" cy="-15" r="1.900" fill="#17292d"/><circle cx="6" cy="-15" r="1.900" fill="#17292d"/><path d="M-3 -6Q0 -3.500 3 -6" stroke="#17292d" stroke-width="1.600" fill="none" stroke-linecap="round"/>';
// a fish facing right, 46 long
const fish=(b,d)=>`<path d="M-12 0L-24 -11Q-20 0 -24 11Z" fill="${d}"/><path d="M-3 -10Q4 -20 9 -9Z" fill="${d}"/><ellipse cx="3" rx="19" ry="12" fill="${b}"/><path d="M-14 4Q4 17 20 4Q14 12 3 12Q-8 12 -14 4Z" fill="${d}" opacity=".55"/><circle cx="13" cy="-3" r="3.600" fill="#fff"/><circle cx="14" cy="-3" r="2" fill="${INK}"/><path d="M2 -5Q7 0 2 5" stroke="${d}" stroke-width="2.500" fill="none" stroke-linecap="round"/>`;
// the firefly you steer
const firefly='<circle r="25" fill="#fff3a8" opacity=".22"/><circle r="17" fill="#fff3a8" opacity=".35"/><ellipse cx="-9" cy="-6" rx="10" ry="6" fill="#fff" opacity=".85" transform="rotate(28 -9 -6)"/><ellipse cx="9" cy="-6" rx="10" ry="6" fill="#fff" opacity=".85" transform="rotate(-28 9 -6)"/><ellipse cy="5" rx="6.500" ry="8.500" fill="#ffe34d"/><circle cy="-5" r="6" fill="#17292d"/><circle cx="-2.200" cy="-6" r="1.500" fill="#fff"/><circle cx="2.200" cy="-6" r="1.500" fill="#fff"/>';
const ember='<path d="M0 -19C5 -11 13 -8 13 3A13 13 0 0 1 -13 3C-13 -3 -9 -6 -8 -11C-5 -9 -3 -8 -3 -5C1 -8 2 -13 0 -19Z" fill="#ff7a1a"/><path d="M0 -4C4 0 7 2 7 7A7 7 0 0 1 -7 7C-7 3 -3 1 0 -4Z" fill="#ffd84a"/>';

// the bloom: one petal per skill, grown by its score out of 1,000. Coordination is the ring that holds them together
const PET='M0 -25C-33 -42 -30 -84 0 -104C30 -84 33 -42 0 -25Z';
function bloom(v,total,{old,label=true,cls=''}={}){
 return `<svg class="bloom ${cls}" viewBox="-150 -150 300 300" role="img" aria-label="${[...SIX,'coordination'].map(s=>window.Lang.t(SK[s].n)+' '+(v[s]==null?'–':v[s])).join(', ')}">
 ${SIX.map((s,i)=>{const sc=v[s]==null?0:.36+.64*v[s]/1000,o=old&&old[s]!=null?.36+.64*old[s]/1000:0;
  return `<g transform="rotate(${i*60})"><path d="${PET}" fill="#fff" opacity=".1" transform="scale(1.12)"/>${sc?`<g class="pet" style="--i:${i}"><g transform="scale(${(sc*1.12).toFixed(3)})"><path d="${PET}" fill="${SK[s].p}"/><path d="M0 -25C33 -42 30 -84 0 -104C10 -80 10 -46 0 -25Z" fill="${SK[s].d}" opacity=".32"/></g></g>`:''}${o?`<path d="${PET}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 5" transform="scale(${(o*1.12).toFixed(3)})"/>`:''}</g>`}).join('')}
 <circle r="31" fill="#fff"/>${v.coordination?`<circle r="33" fill="none" stroke="${SK.coordination.p}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(207.3*(.1+.9*v.coordination/1000)).toFixed(1)} 300" transform="rotate(-90)"/>`:''}<text y="${total==null?6:9}" text-anchor="middle" font-size="${total==null?15:25}" font-weight="700" fill="${INK}">${total==null?window.Lang.t('New'):total}</text>
 ${label?SIX.map((s,i)=>{const a=i*Math.PI/3,r=134;return `<text x="${(Math.sin(a)*r).toFixed(0)}" y="${(-Math.cos(a)*r+5).toFixed(0)}" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">${window.Lang.t({problem:'Problems',agility:'Agility'}[s]||SK[s].n)}</text>`}).join(''):''}</svg>`}
const logo=`<svg class="logo" viewBox="-60 -60 120 120" aria-hidden="true">${SIX.map((s,i)=>`<path d="M0 0C-25 -14 -23 -46 0 -56C23 -46 25 -14 0 0Z" fill="${SK[s].p}" transform="rotate(${i*60})"/>`).join('')}<circle r="13" fill="#fff"/></svg>`;

// scenes, 200 by 130
const sc=(k,b)=>`<svg class="scene" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="130" fill="${SK[k].k}"/>${b}</svg>`;
const cell=(x,y,s,f,lip='#0003')=>`<rect x="${x}" y="${y+3}" width="${s}" height="${s}" rx="${s*.2}" fill="${lip}"/><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.2}" fill="${f}"/>`;
const grid=(nx,ny,s,g,x0,y0,f)=>Array.from({length:nx*ny},(_,i)=>f(i%nx,i/nx|0,x0+(i%nx)*(s+g),y0+(i/nx|0)*(s+g))).join('');
const T=(x,y,t,z,f='#fff',w=700)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="${w}" fill="${f}">${window.Lang.t(t)}</text>`;
const SCENE={
 ice:()=>sc('memory',`<path d="M0 98Q60 84 110 96T200 90V130H0Z" fill="${SK.memory.d}"/><g transform="rotate(-8 100 65)">${grid(6,4,26,4,13,8,(x,y,a,b)=>cell(a,b,26,[[1,1],[3,2],[4,0],[2,3]].some(h=>h[0]===x&&h[1]===y)?'#0b4d63':'#e2f6fb'))}<path d="M26 111V81H86V51H116V21H176" stroke="#fdb827" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="111" r="8" fill="#17292d"/><circle cx="176" cy="21" r="9" fill="#17292d"/><circle cx="176" cy="21" r="4" fill="#fdb827"/></g>`),
 glow:()=>sc('memory',`<circle cx="100" cy="66" r="92" fill="#ea5a3f"/>${grid(4,4,25,5,43,8,(x,y,a,b)=>cell(a,b,25,[1,6,8,15,10].includes(y*4+x)?'#ffe27a':SK.memory.d))}`),
 ricochet:()=>sc('memory',`<rect x="38" y="12" width="124" height="108" rx="14" fill="${SK.memory.d}"/><path d="M0 40H86V94H138V-4" stroke="#ffe27a" stroke-width="6" fill="none" stroke-linejoin="round"/>${[[86,40,1],[86,94,1],[138,94,-1]].map(([x,y,s])=>`<path d="M${x-14} ${y-14*s}L${x+14} ${y+14*s}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`).join('')}<circle cx="14" cy="40" r="10" fill="#fff"/>`),
 putback:()=>sc('memory',`<rect y="60" width="200" height="8" fill="${SK.memory.d}"/><rect y="118" width="200" height="12" fill="${SK.memory.d}"/>${obj('cup',38,42,1.150)}${obj('cactus',100,38,1.150)}${obj('fish',100,98,1.050)}${obj('book',38,98,1.050)}<circle cx="162" cy="40" r="19" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>${at(160,92,OBJ.bell,1.500,-14)}`),
 half:()=>sc('memory',`${at(66,66,`<rect x="-30" y="-40" width="60" height="80" rx="12" fill="${SK.memory.d}"/>`,1,-12)}${at(64,64,`<rect x="-30" y="-40" width="60" height="80" rx="12" fill="#fff"/>${SHAPE.moon('#2c5fe3')}`,1,-12)}${at(136,68,`<rect x="-30" y="-40" width="60" height="80" rx="12" fill="${SK.memory.d}"/>`,1,8)}${at(134,65,`<rect x="-30" y="-40" width="60" height="80" rx="12" fill="#fff"/>${SHAPE.diamond('#2c5fe3')}`,1,8)}`),
 again:()=>sc('focus',`${[0,1,2,3].map(i=>at(34+i*30,78-i*7,`<rect x="-28" y="-37" width="60" height="78" rx="12" fill="${SK.focus.d}"/><rect x="-30" y="-39" width="60" height="78" rx="12" fill="${['#9ee9e4','#c9f4f1','#e6fbfa','#fff'][i]}"/>`,1,i*4-6)).join('')}${at(124,57,SHAPE.star('#dc4429'),1.100,6)}`),
 ticker:()=>sc('focus',`<rect y="34" width="200" height="62" fill="${SK.focus.d}"/><rect x="62" y="40" width="88" height="50" rx="12" fill="#ffe27a"/>${['8','3','7','1','4','9'].map((d,i)=>T(16+i*30+(i>4?6:0),77,d,34,i>1&&i<5?INK:'#9ee9e4')).join('')}<path d="M100 104L110 122H90Z" fill="#fff"/>`),
 odd:()=>sc('focus',[['circle','#ffe27a',30,32],['triangle','#ff8e76',74,28],['circle','#ffe27a',118,36],['drop','#fff',164,30],['triangle','#ff8e76',40,82],['circle','#ffe27a',86,78],['triangle','#ff8e76',132,86],['circle','#ffe27a',174,92]].map(a=>shape(...a,.95)).join('')+`<circle cx="164" cy="30" r="25" fill="none" stroke="#fff" stroke-width="4"/>`),
 sort:()=>sc('focus',`<path d="M100 0V54" stroke="${SK.focus.d}" stroke-width="40"/>${shape('triangle','#dc4429',100,46,1.100)}${[[50,'circle','#dc4429'],[150,'square','#fdb827']].map(([x,s,f])=>`<path d="M${x-38} 84H${x+38}L${x+30} 134H${x-30}Z" fill="#fff"/><path d="M${x-38} 84H${x+38}L${x+36} 94H${x-36}Z" fill="#9ee9e4"/>${shape(s,f,x,113,.8)}`).join('')}`),
 rising:()=>sc('problem',[['12',146,42,30],['5',62,44,27],['9',100,92,24],['-3',34,96,21],['20',172,100,24]].map(([t,x,y,r])=>`<circle cx="${x+3}" cy="${y+4}" r="${r}" fill="${SK.problem.d}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${x-r*.6} ${y-r*.35}A${r*.7} ${r*.7} 0 0 1 ${x-r*.1} ${y-r*.7}" stroke="#b5caff" stroke-width="4" fill="none" stroke-linecap="round"/>${T(x,y+r*.36,t,r,SK.problem.d)}`).join('')),
 picture:()=>sc('problem',`${T(48,42,'2 1',13,'#dbe6ff')}${T(48,64,'5',13,'#dbe6ff')}${T(48,86,'3',13,'#dbe6ff')}${T(48,108,'1',13,'#dbe6ff')}${grid(5,4,19,3,66,26,(x,y,a,b)=>`<rect x="${a}" y="${b}" width="19" height="19" rx="4" fill="${['11010','11111','01110','00100'][y][x]==='1'?'#ffe27a':SK.problem.d}"/>`)}${['2','3','2','3','1'].map((t,i)=>T(75.500+i*22,20,t,13,'#dbe6ff')).join('')}`),
 sums:()=>sc('problem',`<circle cx="100" cy="24" r="42" fill="${SK.problem.d}"/>${T(100,42,'14',32)}${[['8',1],['3',0],['6',1],['5',0]].map(([t,on],i)=>cell(22+i*41,74,33,on?'#ffe27a':'#fff',SK.problem.d)+T(38.500+i*41,97,t,20,INK)).join('')}`),
 shoal:()=>sc('agility',`<path d="M0 88Q50 72 100 88T200 88V130H0Z" fill="#f3a30c"/>${[[48,42],[152,34],[44,96],[158,92]].map(([x,y])=>at(x,y,fish('#2c5fe3','#1b3fa6'),.85)).join('')}${at(100,66,fish('#2c5fe3','#1b3fa6'),1.500,180)}`),
 ink:()=>sc('agility',`${at(100,42,`<rect x="-68" y="-25" width="136" height="50" rx="14" fill="#fff"/>${T(0,11,window.Lang.t('ink: blue').replace('ink: ',''),31,'#dc4429')}`,1,-4)}${at(100,94,`<rect x="-68" y="-25" width="136" height="50" rx="14" fill="#fff"/>${T(0,11,window.Lang.t('ink: red').replace('ink: ',''),31,'#24824a')}`,1,3)}`),
 swap:()=>sc('agility',`<rect y="65" width="200" height="65" fill="#f3a30c"/>${at(70,38,`<rect x="-38" y="-24" width="76" height="48" rx="14" fill="#fff"/>${T(0,11,'7 K',28,INK)}`,1,-5)}${at(132,94,`<rect x="-38" y="-24" width="76" height="48" rx="14" fill="#fff"/>${T(0,11,'4 A',28,INK)}`,1,5)}<path d="M150 28Q180 44 166 66M166 66l-9 -5M166 66l5 -10" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
 crate:()=>sc('language',`<path d="M10 118H190L178 134H22Z" fill="${SK.language.d}"/>${['W','O','R','D','Y','E','T'].map((t,i)=>{const x=i<4?25+i*39:44+(i-4)*39,y=i<4?76:36;return cell(x,y,34,i<4?'#fff':'#e8dcff',SK.language.d)+T(x+17,y+25,t,22,INK)}).join('')}`),
 seven:()=>sc('language',Array.from('PLANET').map((t,i)=>{const a=(i-2)*Math.PI/3,x=100+Math.cos(a)*43,y=65+Math.sin(a)*43;return `<circle cx="${x}" cy="${y+3}" r="19" fill="${SK.language.d}"/><circle cx="${x}" cy="${y}" r="19" fill="${i?'#fff':'#ffe27a'}"/>${T(x,y+8,t,22,INK)}`}).join('')),
 twins:()=>sc('language',`<path d="M58 48C90 48 104 86 140 86" stroke="#ffe27a" stroke-width="7" fill="none"/>${at(64,40,`<rect x="-48" y="-21" width="96" height="42" rx="21" fill="#fff"/>${T(0,8,'quick',22,INK)}`)}${at(134,90,`<rect x="-48" y="-21" width="96" height="42" rx="21" fill="#fff"/>${T(0,8,'rapid',22,INK)}`)}`),
 river:()=>sc('emotion',`<rect width="200" height="130" fill="#3bb4d8"/><path d="M0 0H200V20Q150 28 100 20T0 22Z" fill="#7ac36a"/><path d="M0 112Q50 104 100 112T200 110V130H0Z" fill="#7ac36a"/>${[[60,46,'gloomy'],[128,84,'cheerful']].map(([x,y,t])=>`<rect x="${x-46}" y="${y-13}" width="92" height="30" rx="13" fill="#6b4327"/><rect x="${x-46}" y="${y-16}" width="92" height="28" rx="13" fill="#e0ab6c"/>${T(x,y+3,t,15,INK)}`).join('')}${at(112,62,otter,1.050)}`),
 smile:()=>sc('emotion',grid(4,3,0,46,31,20,(x,y,a,b)=>at(a,b,face(x===2&&y===1?'smile':['sad','flat','cross'][(x+y*2)%3]),.95))),
 firefly:()=>sc('coordination',`<path d="M0 130V84Q24 62 44 88T92 84T140 92T200 74V130Z" fill="${SK.coordination.d}"/>${[[36,34],[150,30],[168,84],[84,96]].map(([x,y])=>at(x,y,ember,1)).join('')}${at(96,46,firefly,1.350)}`)
};
window.Art={sc,cell,grid,SK,SIX,INK,OBJ,SHAPE,at,obj,shape,face,otter,fish,firefly,ember,bloom,logo,SCENE,T};
}
